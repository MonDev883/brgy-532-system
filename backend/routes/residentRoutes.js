const express = require('express');
const router = express.Router();
const Resident = require('../models/Resident');

const { protect, authorizeRoles } = require('../middleware/authMiddleware');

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

// GET /api/residents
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
router.get('/:id', protect, authorizeRoles('Secretary', 'Captain', 'Staff'), async (req, res) => {
  try {
    const resident = await Resident.findById(req.params.id);
    if (!resident) return res.status(404).json({ message: 'Resident not found' });
    res.json(resident);
  } catch (err) {
    if (err.name === 'CastError') return res.status(400).json({ message: 'Invalid resident id' });
    console.error('GET /api/residents/:id error:', err);
    res.status(500).json({ message: 'Failed to fetch resident' });
  }
});

// POST /api/residents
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
router.put('/:id', protect, authorizeRoles('Secretary', 'Captain', 'Staff'), async (req, res) => {
  try {
    const updated = await Resident.findByIdAndUpdate(
      req.params.id,
      pickResidentFields(req.body),
      { new: true, runValidators: true }
    );
    if (!updated) return res.status(404).json({ message: 'Resident not found' });
    res.json(updated);
  } catch (err) {
    if (err.name === 'CastError') return res.status(400).json({ message: 'Invalid resident id' });
    if (err.name === 'ValidationError') {
      return res.status(400).json({ message: 'Invalid resident data', details: err.message });
    }
    console.error('PUT /api/residents/:id error:', err);
    res.status(500).json({ message: 'Failed to update resident' });
  }
});

// DELETE /api/residents/:id
router.delete('/:id', protect, authorizeRoles('Secretary', 'Captain'), async (req, res) => {
  try {
    const deleted = await Resident.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Resident not found' });
    res.json({ message: 'Resident deleted successfully', resident: deleted });
  } catch (err) {
    if (err.name === 'CastError') return res.status(400).json({ message: 'Invalid resident id' });
    console.error('DELETE /api/residents/:id error:', err);
    res.status(500).json({ message: 'Failed to delete resident' });
  }
});

module.exports = router;