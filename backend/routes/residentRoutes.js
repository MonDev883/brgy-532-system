const express = require('express');
const router = express.Router();
const Resident = require('../models/Resident');

// IMPORT YOUR SECURITY MIDDLEWARE
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

// GET /api/residents
// PUBLIC: We must leave this public so the PublicForm can fetch the list 
// to run the "6-month residency" and auto-fill checks on the frontend.
router.get('/', async (req, res) => {
  try {
    const residents = await Resident.find().sort({ lastName: 1, firstName: 1 });
    res.json(residents);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch residents', error: err.message });
  }
});

// POST /api/residents
// PROTECTED: Only logged-in officials can manually add new residents to the system
router.post('/', protect, authorizeRoles('Secretary', 'Captain', 'Staff'), async (req, res) => {
  try {
    const created = await Resident.create(req.body);
    res.status(201).json(created);
  } catch (err) {
    res.status(400).json({ message: 'Failed to create resident', error: err.message });
  }
});

module.exports = router;