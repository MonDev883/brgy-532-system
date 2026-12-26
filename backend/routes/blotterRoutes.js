const express = require('express');
const router = express.Router();
const Blotter = require('../models/Blotter');

// IMPORT YOUR SECURITY MIDDLEWARE
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

// FIELD ALLOWLIST (Add any extra optional fields from models/Blotter.js here)
const ALLOWED_BLOTTER_FIELDS = [
  'complainant',
  'respondent',
  'date',
  'place',
  'narrative',
  'time',
  'complainantAddress',
  'complainantContact',
  'respondentAddress',
  'respondentContact',
];

const pickBlotterFields = (body = {}) => {
  const clean = {};
  for (const field of ALLOWED_BLOTTER_FIELDS) {
    if (body[field] !== undefined) {
      clean[field] = body[field];
    }
  }
  return clean;
};

// GET /api/blotters
// PROTECTED: Only authorized barangay officials can view the blotter logbook
router.get('/', protect, authorizeRoles('Secretary', 'Captain', 'Lupon', 'Staff'), async (req, res) => {
  try {
    const blotters = await Blotter.find({ isArchived: { $ne: true } }).sort({ createdAt: -1 });
    res.json(blotters);
  } catch (err) {
    console.error('❌ GET /api/blotters error:', err);
    res.status(500).json({ message: 'Failed to fetch blotters.'});
  }
});

// GET /api/blotters/archives
// PROTECTED: Fetch only the archived blotter records
router.get('/archives', protect, authorizeRoles('Secretary', 'Captain', 'Lupon', 'Staff'), async (req, res) => {
  try {
    // Specifically looking for records where isArchived is exactly true
    const archivedBlotters = await Blotter.find({ isArchived: true }).sort({ updatedAt: -1 });
    return res.json(archivedBlotters);
  } catch (err) {
    console.error('❌ GET /api/blotters/archives error:', err);
    return res.status(500).json({ message: 'Failed to fetch archived blotters', });
  }
});

// POST /api/blotters
// PROTECTED: Only authorized barangay officials can create a new blotter record
router.post('/', protect, authorizeRoles('Secretary', 'Captain', 'Lupon'), async (req, res) => {
  try {
    const cleanData = pickBlotterFields(req.body);
    const finalCaseNo = String(req.body?.caseNo || req.body?.id || '').trim();
    
    if (
      !finalCaseNo ||
      !cleanData.complainant ||
      !cleanData.respondent ||
      !cleanData.date ||
      !cleanData.place ||
      !cleanData.narrative
    ) {
      return res.status(400).json({
        message: 'Case No., Complainant, Respondent, Date, Place, and Narrative are required.',
      });
    }

    const created = await Blotter.create({
      ...cleanData,
      caseNo: finalCaseNo,
      status: 'Recorded',
      isArchived: false,
    });
    
    return res.status(201).json(created);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: 'Duplicate blotter case number.' });
    }
    if (err.name === 'ValidationError') {
      const firstMsg = Object.values(err.errors || {})[0]?.message;
      return res.status(400).json({ message: firstMsg || 'Invalid blotter report data.' });
    }
    console.error('❌ POST /api/blotters error:', err);
    res.status(500).json({ message: 'Failed to save blotter report', });
  }
});

// PATCH /api/blotters/:caseNo/status
// PROTECTED: Only authorized barangay officials can settle or endorse cases
router.patch('/:caseNo/status', protect, authorizeRoles('Secretary', 'Captain', 'Lupon'), async (req, res) => {
  try {
    const { status: nextStatus } = req.body || {};
    const blotter = await Blotter.findOne({ caseNo: req.params.caseNo });

    if (!blotter) {
      return res.status(404).json({ message: 'Blotter record not found.' });
    }

    if (blotter.isArchived) {
      return res.status(400).json({
        message: 'Archived blotter records cannot be modified. Restore it first.',
      });
    }

    if (blotter.status !== 'Recorded') {
      return res.status(400).json({
        message: `Case ${blotter.caseNo} is already marked "${blotter.status}".`,
      });
    }

    if (!['Settled', 'Endorsed to Lupon'].includes(nextStatus)) {
      return res.status(400).json({ message: 'Invalid blotter status.' });
    }

    blotter.status = nextStatus;  
    await blotter.save();
    res.json(blotter);
  } catch (err) {
    console.error('❌ PATCH /api/blotters/:caseNo/status error:', err);
    return res.status(500).json({ message: 'Failed to update blotter status.' });
  }
});

// PATCH /api/blotters/:caseNo/archive
// PROTECTED: Only authorized officials can archive records
router.patch('/:caseNo/archive', protect, authorizeRoles('Secretary', 'Captain', 'Lupon'), async (req, res) => {
  try {
    const blotter = await Blotter.findOne({ caseNo: req.params.caseNo });

    if (!blotter) {
      return res.status(404).json({ message: 'Blotter record not found.' });
    }

    blotter.isArchived = true;
    await blotter.save();

    return res.json({ message: 'Blotter successfully archived', blotter });
  } catch (err) {
    console.error('❌ PATCH /api/blotters/:caseNo/archive error:', err);
    res.status(500).json({ message: 'Failed to archive blotter.' });
  }
});

// PATCH /api/blotters/:caseNo/unarchive
// PROTECTED: Restore an archived blotter back to the active logbook
router.patch('/:caseNo/unarchive', protect, authorizeRoles('Secretary', 'Captain', 'Lupon'), async (req, res) => {
  try {
    const blotter = await Blotter.findOne({ caseNo: req.params.caseNo });

    if (!blotter) {
      return res.status(404).json({ message: 'Blotter record not found.' });
    }

    blotter.isArchived = false; 
    await blotter.save();
    
    return res.json({ message: 'Blotter successfully restored', blotter });
  } catch (err) {
    console.error('❌ PATCH /api/blotters/:caseNo/unarchive error:', err);
    res.status(500).json({ message: 'Failed to unarchive blotter.' });
  }
});

module.exports = router;