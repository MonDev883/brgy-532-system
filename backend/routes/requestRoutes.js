const express = require('express');
const { rateLimit } = require('express-rate-limit');
const router = express.Router();
const Application = require('../models/Application');
const Setting = require('../models/Setting');
const Resident = require('../models/Resident');

// IMPORT YOUR SECURITY MIDDLEWARE
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

const TERMINAL_STATUSES = ['Released', 'Rejected', 'Claimed'];

const escapeRegex = (str = '') => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const getManilaTodayISO = () =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Manila',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());

const getDayNameFromISO = (dateStr = '') => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return null;
  const d = new Date(`${dateStr}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return null;
  return ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d.getUTCDay()];
};

const normalizeName = (str = '') =>
  String(str).trim().replace(/\s+/g, ' ').toLowerCase();

const calculateMonthsOfResidency = (startDateVal) => {
  if (!startDateVal) return 0;
  const start = new Date(startDateVal);
  if (Number.isNaN(start.getTime())) return 0;

  const now = new Date();
  const months =
    (now.getFullYear() - start.getFullYear()) * 12 +
    (now.getMonth() - start.getMonth());

  return now.getDate() < start.getDate() ? months - 1 : months;
};

const matchesResidentName = (resident, fullName, reqFirstName, reqLastName) => {
  const rFirst = normalizeName(resident.firstName);
  const rMiddle = normalizeName(resident.middleName);
  const rLast = normalizeName(resident.lastName);

  if (!rFirst || !rLast) return false;

  // Match directly if separate first/last names are sent
  if (
    typeof reqFirstName === 'string' &&
    typeof reqLastName === 'string' &&
    reqFirstName.trim() &&
    reqLastName.trim()
  ) {
    return (
      rFirst === normalizeName(reqFirstName) &&
      rLast === normalizeName(reqLastName)
    );
  }

  // Otherwise match against combined fullName (with or without middle name/initial)
  const target = normalizeName(fullName).replace(/\./g, '');
  const candidates = [
    `${rFirst} ${rLast}`,
    rMiddle ? `${rFirst} ${rMiddle} ${rLast}` : null,
    rMiddle ? `${rFirst} ${rMiddle[0]} ${rLast}` : null,
    `${rLast}, ${rFirst}`,
    rMiddle ? `${rLast}, ${rFirst} ${rMiddle}` : null,
  ]
    .filter(Boolean)
    .map((c) => normalizeName(c).replace(/\./g, ''));

  if (candidates.includes(target)) return true;

  // Also match if resident record has no middleName stored, but applicant typed one
  if (!rMiddle && target.startsWith(`${rFirst} `) && target.endsWith(` ${rLast}`)) {
    return true;
  }

  return false;
};

// 1. RATE LIMITERS FOR PUBLIC ENDPOINTS
const publicTrackLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 30,                  // max 30 tracking lookups per IP
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many tracking attempts. Please try again in 15 minutes.' }
});

const publicSubmitLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10,                  // max 10 submissions per IP
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many submissions from this device. Please try again later.' }
});

// 2. FIELD ALLOWLIST (Blocks attackers from injecting status: "Approved" or fake ref)
const ALLOWED_PUBLIC_FIELDS = [
  'type',
  'docType',
  'purpose',
  'fullName',
  'dob',
  'age',
  'mobile',
  'address',
  'dateStarted',
  'schoolName',
  'grade',
  'schoolYear',
  'hospital',
  'diagnosis',
  'note',
  'chosenDate',
  'chosenTime',
  'requirements',
  'requirementNotes'
];

const pickPublicRequestFields = (body = {}) => {
  const clean = {};
  for (const field of ALLOWED_PUBLIC_FIELDS) {
    if (body[field] !== undefined) {
      clean[field] = body[field];
    }
  }
  return clean;
};

// 3. SERVER-SIDE REFERENCE NUMBER GENERATOR
async function generateNextRef(type) {
  const year = new Date().getFullYear();
  const prefix =
    type === 'certificate' ? 'BRGY532'
      : type === 'educational' ? 'EDU532'
        : type === 'medical' ? 'MED532'
          : 'FIN532';

  const pattern = `^${prefix}-${year}-`;

  // Includes archived records so old reference numbers are never reused
  const latest = await Application.findOne({ ref: { $regex: pattern } })
    .sort({ ref: -1 })
    .select('ref')
    .lean();

  let nextNum = 1;
  if (latest?.ref) {
    const lastPart = parseInt(latest.ref.split('-').pop(), 10);
    if (!Number.isNaN(lastPart)) nextNum = lastPart + 1;
  }

  return `${prefix}-${year}-${String(nextNum).padStart(4, '0')}`;
}

// =========================================================================
// PUBLIC ROUTE A: GET /api/requests/slot-counts
// Returns ONLY numbers — zero resident data exposed
// =========================================================================
router.get('/slot-counts', async (req, res) => {
  try {
    const types = ['educational', 'medical', 'financial'];

    const grouped = await Application.aggregate([
      {
        $match: {
          type: { $in: types },
          isArchived: { $ne: true },
          status: { $ne: 'Rejected' }
        }
      },
      { $group: { _id: '$type', count: { $sum: 1 } } }
    ]);

    const counts = { educational: 0, medical: 0, financial: 0 };
    for (const row of grouped) {
      counts[row._id] = row.count;
    }

    return res.json(counts);
  } catch (err) {
    console.error('GET /api/requests/slot-counts error:', err);
    return res.status(500).json({ message: 'Failed to load slot counts.' });
  }
});

// =========================================================================
// PUBLIC ROUTE B: GET /api/requests/track/:ref
// Rate-limited, returns ONLY status & schedule (ZERO PII)
// =========================================================================
router.get('/track/:ref', publicTrackLimiter, async (req, res) => {
  try {
    const rawRef = (req.params.ref || '').trim().toUpperCase();
    if (!rawRef) {
      return res.status(400).json({ message: 'Reference number is required.' });
    }

    const record = await Application.findOne({
      ref: rawRef,
      isArchived: { $ne: true }
    })
      .select('-_id ref type docType status chosenDate chosenTime remarks createdAt')
      .lean();

    if (!record) {
      return res.status(404).json({ message: 'No application found with that reference number.' });
    }

    return res.json(record);
  } catch (err) {
    console.error('GET /api/requests/track/:ref error:', err);
    return res.status(500).json({ message: 'Failed to look up reference number.' });
  }
});

// =========================================================================
// PUBLIC ROUTE C: POST /api/requests
// Validates required fields & slots, blocks duplicates, silently checks RBI,
// generates ref & forces status: "Pending"
// =========================================================================
router.post('/', publicSubmitLimiter, async (req, res) => {
  try {
    const cleanData = pickPublicRequestFields(req.body);
    const validTypes = ['certificate', 'educational', 'medical', 'financial'];

    if (!validTypes.includes(cleanData.type)) {
      return res.status(400).json({ message: 'Invalid application type.' });
    }

    if (req.body.privacyConsent !== true) {
      return res.status(400).json({
        message: 'You must agree to the Data Privacy Notice (RA 10173) before submitting.',
      });
    }

    if (
      !cleanData.fullName?.trim() ||
      !cleanData.dob ||
      !cleanData.mobile ||
      !cleanData.address ||
      !cleanData.dateStarted ||
      !cleanData.chosenDate ||
      !cleanData.chosenTime
    ) {
      return res.status(400).json({ message: 'Missing required application fields.' });
    }

// 0. Server-side date, holiday, and schedule-day validation
    const chosenDateStr = String(cleanData.chosenDate).trim();
    const chosenDayName = getDayNameFromISO(chosenDateStr);

    if (!chosenDayName) {
      return res.status(400).json({ message: 'Invalid appointment date format.' });
    }

    if (chosenDateStr < getManilaTodayISO()) {
      return res.status(400).json({
        message: 'Selected appointment date has already passed. Please choose an upcoming date.',
      });
    }

    const holidaySetting = await Setting.findOne({ key: 'holidays' }).lean();
    const closedMatch = (holidaySetting?.closedDates || []).find(
      (entry) => entry.date === chosenDateStr
    );

    if (closedMatch) {
      return res.status(400).json({
        code: 'CLOSED_DATE',
        message: `Barangay Hall is closed on ${closedMatch.date} (${
          closedMatch.reason || 'Holiday'
        }). Please select another available date.`,
      });
    }

    const assistanceSetting =
      cleanData.type !== 'certificate'
        ? await Setting.findOne({ key: cleanData.type }).lean()
        : null;

    const allowedDays =
      cleanData.type === 'certificate'
        ? ['Mon', 'Wed', 'Fri']
        : assistanceSetting?.scheduleDays?.length
          ? assistanceSetting.scheduleDays
          : ['Mon', 'Wed', 'Fri'];

    if (!allowedDays.includes(chosenDayName)) {
      return res.status(400).json({
        message: `Barangay 532 does not process this service on ${chosenDayName}. Available days: ${allowedDays.join(', ')}.`,
      });
    }

    // 1. Server-side duplicate check
    const existingActive = await Application.findOne({
      fullName: { $regex: `^${escapeRegex(cleanData.fullName.trim())}$`, $options: 'i' },
      type: cleanData.type,
      isArchived: { $ne: true },
      status: { $in: ['Pending', 'Approved', 'Ready for Pickup'] }
    }).select('_id');

    if (existingActive) {
      return res.status(409).json({
        message: `You already have an active ${cleanData.type === 'certificate'
            ? 'Certificate request'
            : `${cleanData.type} Assistance application`
          }. Please wait for it to be processed or claimed before submitting another one.`
      });
    }

    // 2. Server-side slot limit check (for assistance types)
    if (cleanData.type !== 'certificate') {
      if (assistanceSetting && typeof assistanceSetting.totalSlots === 'number') {
        const taken = await Application.countDocuments({
          type: cleanData.type,
          isArchived: { $ne: true },
          status: { $ne: 'Rejected' }
        });

        if (taken >= assistanceSetting.totalSlots) {  
          return res.status(409).json({
            code: 'NO_SLOTS',
            message: 'Sorry, all slots for this assistance are already filled.'
          });
        }
      }
    }

    // 3. Silent backend residency verification against RBI masterlist (RA 10173 safe)
    let residencyVerified = false;
    let meetsSixMonthResidency = false;
    let residencyStatus = 'Unlisted — Verify ID';
    let matchedResidentId = null;

    const sameDobResidents = await Resident.find({
      dob: String(cleanData.dob).trim()
    })
      .select('_id firstName middleName lastName dateStarted dateStartedResidency')
      .lean();

    const matchedResident = sameDobResidents.find((r) =>
      matchesResidentName(r, cleanData.fullName, req.body.firstName, req.body.lastName)
    );

    if (matchedResident) {
      residencyVerified = true;
      matchedResidentId = matchedResident._id;

      const residencyStart =
        matchedResident.dateStartedResidency || matchedResident.dateStarted;
      meetsSixMonthResidency = calculateMonthsOfResidency(residencyStart) >= 6;
      residencyStatus = meetsSixMonthResidency
        ? 'Verified (6+ Months)'
        : 'Verified (Under 6 Months)';
    }

    // 4. Create with server-generated ref (retries up to 3x if two users submit simultaneously)
    let saved = null;
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const ref = await generateNextRef(cleanData.type);
        saved = await Application.create({
          ...cleanData,
          ref,
          status: 'Pending',
          isArchived: false,
          privacyConsent: true,
          privacyConsentAt: new Date(),
          residencyVerified,
          meetsSixMonthResidency,
          residencyStatus,
          matchedResidentId,
        });
        break;
      } catch (createErr) {
        if (createErr.code === 11000 && attempt < 2) continue;
        throw createErr;
      }
    }

    // Return normal receipt to PublicForm without leaking internal RBI verification fields
    const {
      residencyVerified: _rv,
      meetsSixMonthResidency: _m6,
      residencyStatus: _rs,
      matchedResidentId: _mrid,
      ...publicReceipt
    } = saved.toObject();

    return res.status(201).json(publicReceipt);
  } catch (err) {
    if (err.name === 'ValidationError') {
      return res.status(400).json({ message: 'Invalid application data.', details: err.message });
    }
    console.error('POST /api/requests error:', err);
    return res.status(500).json({ message: 'Server error: Failed to submit application.' });
  }
});

// =========================================================================
// PUBLIC ROUTE D: GET /api/requests/settings
// PublicForm needs this to render available days, slots, and requirements
// =========================================================================
router.get('/settings', async (req, res) => {
  try {
    const docs = await Setting.find();
    const map = {};
    for (const d of docs) {
      map[d.key] = {
        totalSlots: d.totalSlots,
        scheduleDays: d.scheduleDays,
        timeSlots: d.timeSlots,
        requirements: d.requirements,
      };
    }
    res.json(map);
  } catch (err) {
    res.status(500).json({ message: 'Failed to load settings', error: err.message });
  }
});

// =========================================================================
// PROTECTED OFFICIAL ROUTES BELOW
// =========================================================================

// GET /api/requests
// PROTECTED: Only logged-in officials can view the master list of applications
router.get('/', protect, authorizeRoles('Secretary', 'Captain', 'Staff'), async (req, res) => {
  try {
    const filter = { isArchived: { $ne: true } };
    if (req.query.type) filter.type = req.query.type;
    if (req.query.status) filter.status = req.query.status;

    const records = await Application.find(filter).sort({ createdAt: 1 });
    res.json(records);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch requests', error: err.message });
  }
});

// GET /api/requests/archives
// PROTECTED: Fetch only the archived applications
router.get('/archives', protect, authorizeRoles('Secretary', 'Captain', 'Staff'), async (req, res) => {
  try {
    const archivedApps = await Application.find({ isArchived: true }).sort({ updatedAt: -1 });
    res.json(archivedApps);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch archived applications', error: err.message });
  }
});

// PUT /api/requests/settings/:key
// PROTECTED: Only the Secretary (and Captain) can modify the system settings
router.put('/settings/:key', protect, authorizeRoles('Secretary'), async (req, res) => {
  try {
    const { key } = req.params;
    if (!['educational', 'financial', 'medical'].includes(key)) {
      return res.status(400).json({ message: 'Invalid assistance key.' });
    }

    const updated = await Setting.findOneAndUpdate(
      { key },
      {
        key,
        totalSlots: Number(req.body.totalSlots) || 0,
        scheduleDays: Array.isArray(req.body.scheduleDays) ? req.body.scheduleDays : [],
        timeSlots: Array.isArray(req.body.timeSlots) ? req.body.timeSlots : [],
        requirements: Array.isArray(req.body.requirements) ? req.body.requirements : [],
      },
      { new: true, upsert: true }
    );

    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: 'Failed to save settings', error: err.message });
  }
});

// PATCH /api/requests/:ref/status
// PROTECTED: Only logged-in officials can approve, reject, or release applications
router.patch('/:ref/status', protect, authorizeRoles('Secretary', 'Captain', 'Staff'), async (req, res) => {
  try {
    const { status: nextStatus, remarks } = req.body;
    const appDoc = await Application.findOne({ ref: req.params.ref });

    if (!appDoc) {
      return res.status(404).json({ message: 'Application not found.' });
    }

    const currentStatus = appDoc.status;

    if (TERMINAL_STATUSES.includes(currentStatus)) {
      return res.status(400).json({
        message: `This record is already marked "${currentStatus}" and cannot be changed.`,
      });
    }

    if (appDoc.type === 'certificate') {
      if (nextStatus === 'Claimed' && currentStatus !== 'Ready for Pickup') {
        return res.status(400).json({
          message: 'Please mark certificate as "Ready for Pickup" before marking "Claimed".',
        });
      }
      if (!['Ready for Pickup', 'Claimed'].includes(nextStatus)) {
        return res.status(400).json({ message: 'Invalid certificate status transition.' });
      }
    } else {
      if (currentStatus === 'Approved' && nextStatus !== 'Released') {
        return res.status(400).json({
          message: 'Approved applications can only transition to "Released".',
        });
      }
      if (nextStatus === 'Released' && currentStatus !== 'Approved') {
        return res.status(400).json({
          message: 'Application must be "Approved" before marking as "Released".',
        });
      }
      if (!['Approved', 'Released', 'Rejected'].includes(nextStatus)) {
        return res.status(400).json({ message: 'Invalid assistance status transition.' });
      }
    }

    appDoc.status = nextStatus;
    if (typeof remarks === 'string' && remarks.trim()) {
      appDoc.remarks = remarks.trim();
    }

    await appDoc.save();
    res.json(appDoc);
  } catch (err) {
    res.status(400).json({ message: 'Failed to update status', error: err.message });
  }
});

// PATCH /api/requests/:id/archive
router.patch('/:id/archive', protect, authorizeRoles('Secretary', 'Staff'), async (req, res) => {
  try {
    const record = await Application.findById(req.params.id);
    if (!record) return res.status(404).json({ message: 'Record not found.' });

    record.isArchived = true;
    await record.save();
    res.json({ message: 'Record archived', record });
  } catch (err) {
    res.status(500).json({ message: 'Failed to archive record', error: err.message });
  }
});

// PATCH /api/requests/:id/unarchive
// PROTECTED: Restore an archived application/certificate
router.patch('/:id/unarchive', protect, authorizeRoles('Secretary', 'Staff'), async (req, res) => {
  try {
    const record = await Application.findById(req.params.id);
    if (!record) return res.status(404).json({ message: 'Record not found.' });

    record.isArchived = false;
    await record.save();
    res.json({ message: 'Record restored', record });
  } catch (err) {
    res.status(500).json({ message: 'Failed to unarchive record', error: err.message });
  }
});

module.exports = router;