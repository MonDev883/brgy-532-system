const express = require('express');
const router = express.Router();
const Application = require('../models/Application');
const Setting = require('../models/Setting');

// IMPORT YOUR SECURITY MIDDLEWARE
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

const TERMINAL_STATUSES = ['Released', 'Rejected', 'Claimed'];

// GET /api/requests
// PROTECTED: Only logged-in officials can view the master list of applications
router.get('/', async (req, res) => {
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

// POST /api/requests
// PUBLIC: Residents must be able to submit forms from the frontend without a token
router.post('/', async (req, res) => {
  try {
    const data = req.body;

    if (!data.ref || !data.type || !data.fullName || !data.dob || !data.mobile || !data.address || !data.dateStarted || !data.chosenDate || !data.chosenTime) {
      return res.status(400).json({ message: 'Missing required application fields.' });
    }

    if (data.type !== 'certificate') {
      const setting = await Setting.findOne({ key: data.type });
      if (setting && typeof setting.totalSlots === 'number') {
        const takenCount = await Application.countDocuments({ type: data.type });
        if (takenCount >= setting.totalSlots) {
          return res.status(409).json({ message: 'No slots remaining for this assistance type.' });
        }
      }
    }

    const created = await Application.create({
      ...data,
      status: 'Pending',
    });

    res.status(201).json(created);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: 'Duplicate reference number.' });
    }
    res.status(400).json({ message: 'Failed to submit application', error: err.message });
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

// GET /api/requests/settings
// PUBLIC: The PublicForm needs this to render available days, slots, and requirements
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

// PUT /api/requests/settings/:key
// PROTECTED: Only the Secretary (and Captain) can modify the system settings
router.put('/settings/:key', protect, authorizeRoles('Secretary', 'Captain'), async (req, res) => {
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

// PATCH /api/requests/:id/archive
router.patch('/:id/archive', protect, authorizeRoles('Secretary', 'Captain', 'Staff'), async (req, res) => {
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
router.patch('/:id/unarchive', protect, authorizeRoles('Secretary', 'Captain', 'Staff'), async (req, res) => {
  try {
    const record = await Application.findById(req.params.id); 
    if (!record) return res.status(404).json({ message: 'Record not found.' });
    
    record.isArchived = false; // Changes it back to false
    await record.save();
    res.json({ message: 'Record restored', record });
  } catch (err) {
    res.status(500).json({ message: 'Failed to unarchive record', error: err.message });
  }
});

module.exports = router;