const express = require('express');
const router = express.Router();
const Setting = require('../models/Setting');
const Application = require('../models/Application');

// ADDED: The security middleware imports
const { protect, authorizeRoles } = require('../middleware/authMiddleware'); 

// GET /api/assistance/settings
// PUBLIC: Must be unlocked so the public form can load available schedule days/slots
router.get('/settings', async (req, res) => {
  try {
    const docs = await Setting.find();
    const settingsMap = {};
    for (const doc of docs) {
      settingsMap[doc.key] = {
        totalSlots: doc.totalSlots,
        scheduleDays: doc.scheduleDays,
        timeSlots: doc.timeSlots,
        requirements: doc.requirements,
      };
    }
    res.json(settingsMap);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch assistance settings', error: err.message });
  }
});

// PUT /api/assistance/settings/:key
// SECURED: Added protect and authorizeRoles so only the Secretary can save changes
router.put('/settings/:key', protect, authorizeRoles('Secretary'), async (req, res) => {
  try {
    const { key } = req.params;
    if (!['educational', 'financial', 'medical'].includes(key)) {
      return res.status(400).json({ message: 'Invalid assistance program key.' });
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
    res.status(400).json({ message: 'Failed to update assistance settings', error: err.message });
  }
});

// GET /api/assistance/summary
// PUBLIC: Must be unlocked so the public form can calculate remaining slots
router.get('/summary', async (req, res) => {
  try {
    const keys = ['educational', 'financial', 'medical'];
    const settingsDocs = await Setting.find({ key: { $in: keys } });
    const summary = {};

    for (const key of keys) {
      const setting = settingsDocs.find((s) => s.key === key);
      const totalSlots = setting ? setting.totalSlots : 0;
      const taken = await Application.countDocuments({ type: key });
      summary[key] = {
        totalSlots,
        taken,
        remaining: Math.max(0, totalSlots - taken),
      };
    }

    res.json(summary);
  } catch (err) {
    res.status(500).json({ message: 'Failed to load assistance summary', error: err.message });
  }
});



module.exports = router;