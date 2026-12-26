const express = require('express');
const { rateLimit } = require('express-rate-limit');
const router = express.Router();
const Resident = require('../models/Resident');

// IMPORT YOUR SECURITY MIDDLEWARE
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

const escapeRegex = (str = '') => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const calculateMonthsOfResidency = (startDateStr) => {
  if (!startDateStr || !startDateStr.trim()) return 0;
  const start = new Date(startDateStr);
  if (Number.isNaN(start.getTime())) return 0;

  const now = new Date();
  const months =
    (now.getFullYear() - start.getFullYear()) * 12 +
    (now.getMonth() - start.getMonth());

  return now.getDate() < start.getDate() ? months - 1 : months;
};

// Allowlist fields so unexpected req.body keys cannot overwrite protected fields
const ALLOWED_RESIDENT_FIELDS = [
  'firstName',
  'middleName',
  'lastName',
  'dob',
  'mobile',
  'contactNo',
  'houseNo',
  'street',
  'streetName',
  'dateStarted',
  'dateStartedResidency'
];

const pickResidentFields = (body = {}) => {
  const clean = {};
  for (const field of ALLOWED_RESIDENT_FIELDS) {
    if (body[field] !== undefined) {
      clean[field] = body[field];
    }
  }
  return clean;
};

const publicCheckLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 15,                  // max 15 checks per IP per window
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many verification attempts. Please try again later.' }
});

// POST /api/residents/check-residency
// PUBLIC: Minimal verification endpoint for PublicForm only
router.post('/check-residency', publicCheckLimiter, async (req, res) => {
  try {
    const { firstName, lastName, dob } = req.body || {};

    if (
      typeof firstName !== 'string' ||
      typeof lastName !== 'string' ||
      typeof dob !== 'string' ||
      !firstName.trim() ||
      !lastName.trim() ||
      !dob.trim()
    ) {
      return res.status(400).json({
        message: 'First name, last name, and date of birth are required.'
      });
    }

    const resident = await Resident.findOne({
      firstName: { $regex: `^${escapeRegex(firstName.trim())}$`, $options: 'i' },
      lastName: { $regex: `^${escapeRegex(lastName.trim())}$`, $options: 'i' },
      dob: dob.trim()
    }).select(
      'firstName middleName lastName houseNo street streetName dateStarted dateStartedResidency'
    );

    if (!resident) {
      return res.status(200).json({
        found: false,
        meetsSixMonthResidency: false,
        message: 'No matching resident record found.'
      });
    }

    const residencyStart = resident.dateStartedResidency || resident.dateStarted;
    const monthsOfResidency = calculateMonthsOfResidency(residencyStart);
    const meetsSixMonthResidency = monthsOfResidency >= 6;

    return res.status(200).json({
      found: true,
      meetsSixMonthResidency,
      autofill: {
        firstName: resident.firstName,
        middleName: resident.middleName || '',
        lastName: resident.lastName,
        houseNo: resident.houseNo || '',
        streetName: resident.streetName || resident.street || '',
        dateStarted: residencyStart ? String(residencyStart).slice(0, 10) : ''
      }
    });
  } catch (err) {
    console.error('POST /api/residents/check-residency error:', err);
    return res.status(500).json({ message: 'Failed to verify residency.' });
  }
});

// GET /api/residents 
// PROTECTED: Only logged-in officials can view the full resident list
router.get('/', protect, authorizeRoles('Secretary', 'Captain', 'Staff'), async (req, res) => {
  try {
    const residents = await Resident.find().sort({ lastName: 1, firstName: 1 });
    res.json(residents);
  } catch (err) {
    console.error('GET /api/residents error:', err);
    res.status(500).json({ message: 'Failed to fetch residents' });
  }
});

// GET /api/residents/:id
// PROTECTED: Only logged-in officials can fetch one resident by id
router.get('/:id', protect, authorizeRoles('Secretary', 'Captain', 'Staff'), async (req, res) => {
  try {
    const resident = await Resident.findById(req.params.id);

    if (!resident) {
      return res.status(404).json({ message: 'Resident not found' });
    }

    res.json(resident);
  } catch (err) {
    if (err.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid resident id' });
    }

    console.error('GET /api/residents/:id error:', err);
    res.status(500).json({ message: 'Failed to fetch resident' });
  }
});

// POST /api/residents
// PROTECTED: Only logged-in officials can manually add new residents to the system
router.post('/', protect, authorizeRoles('Secretary', 'Captain', 'Staff'), async (req, res) => {
  try {
    const created = await Resident.create(pickResidentFields(req.body));
    res.status(201).json(created);
  } catch (err) {
    if (err.name === 'ValidationError') {
      return res.status(400).json({ message: 'Invalid resident data', details: err.message });
    }
    console.error('POST /api/residents error:', err);
    res.status(500).json({ message: 'Failed to create resident' });
  }
});

// PUT /api/residents/:id
// PROTECTED: Only logged-in officials can update an existing resident
router.put('/:id', protect, authorizeRoles('Secretary', 'Captain', 'Staff'), async (req, res) => {
  try {
    const updated = await Resident.findByIdAndUpdate(
      req.params.id,
      pickResidentFields(req.body),
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ message: 'Resident not found' });
    }

    res.json(updated);
  } catch (err) {
    if (err.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid resident id' });
    }
    if (err.name === 'ValidationError') {
      return res.status(400).json({ message: 'Invalid resident data', details: err.message });
    }

    console.error('PUT /api/residents/:id error:', err);
    res.status(500).json({ message: 'Failed to update resident' });
  }
});

// DELETE /api/residents/:id
// PROTECTED: Only logged-in officials can delete a resident
router.delete('/:id', protect, authorizeRoles('Secretary', 'Captain', 'Staff'), async (req, res) => {
  try {
    const deleted = await Resident.findByIdAndDelete(req.params.id);

    if (!deleted) {
      return res.status(404).json({ message: 'Resident not found' });
    }

    res.json({
      message: 'Resident deleted successfully',
      resident: deleted
    });
  } catch (err) {
    if (err.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid resident id' });
    }

    console.error('DELETE /api/residents/:id error:', err);
    res.status(500).json({ message: 'Failed to delete resident' });
  }
});



module.exports = router;