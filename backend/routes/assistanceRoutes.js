const express = require('express');
const router = express.Router();
const Setting = require('../models/Setting');
const Application = require('../models/Application');

// ADDED: The security middleware imports
const { protect, authorizeRoles } = require('../middleware/authMiddleware'); 

const cleanStringArray = (arr) =>
  Array.isArray(arr)
    ? arr.map((item) => String(item).trim()).filter(Boolean)
    : [];

const isValidISODate = (dateStr) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
};

const cleanClosedDates = (arr) => {
  if (!Array.isArray(arr)) return [];
  const byDate = new Map();

  for (const item of arr) {
    const date = String(item?.date || '').trim();
    if (!isValidISODate(date)) continue;

    const reason =
      String(item?.reason || '').trim() || 'Holiday / Barangay Hall Closed';
    byDate.set(date, { date, reason: reason.slice(0, 120) });
  }

  return Array.from(byDate.values()).sort((a, b) =>
    a.date.localeCompare(b.date)
  );
};

// GET /api/assistance/settings
// PUBLIC: Must be unlocked so the public form can load available schedule days, slots and requirements
router.get('/settings', async (req, res) => {
  try {
    const docs = await Setting.find().lean();
    const settingsMap = {
      holidays: { closedDates: [] },
    };

    for (const doc of docs) {
      if(doc.key === 'holidays') {
        settingsMap.holidays = {
          closedDates: cleanClosedDates(doc.closedDates),
        };
      } else {
      settingsMap[doc.key] = {
        totalSlots: doc.totalSlots,
        scheduleDays: doc.scheduleDays,
        timeSlots: doc.timeSlots,
        requirements: doc.requirements,
      };
    }
 }
    res.json(settingsMap);
  } catch (err) {
    console.error('❌ GET /api/assistance/settings error:', err);
    return res.status(500).json({ message: 'Failed to fetch assistance settings.' });
  }
});

router.put(
  '/settings/holidays',
  protect,
  authorizeRoles('Secretary', 'Captain'),
  async (req, res) => {
    try {
      if (!Array.isArray(req.body?.closedDates)) {
        return res.status(400).json({
          message: 'closedDates must be an array of { date, reason } entries.',
        });
      }

      const cleaned = cleanClosedDates(req.body.closedDates);

      const updated = await Setting.findOneAndUpdate(
        { key: 'holidays' },
        {
          key: 'holidays',
          closedDates: cleaned,
        },
        { new: true, upsert: true, runValidators: true }
      );

      return res.json({
        key: updated.key,
        closedDates: updated.closedDates,
      });
    } catch (err) {
      console.error('❌ PUT /api/assistance/settings/holidays error:', err);
      return res.status(500).json({ message: 'Failed to update holiday closed dates.' });
    }
  }
);

// PUT /api/assistance/settings/:key
// SECURED: Added protect and authorizeRoles so only the Secretary can save changes
router.put('/settings/:key', protect, authorizeRoles('Secretary'), async (req, res) => {
  try {
    const { key } = req.params;
    if (!['educational', 'financial', 'medical'].includes(key)) {
      return res.status(400).json({ message: 'Invalid assistance program key.' });
    }

    const parsedSlots = Math.max(0, Number(req.body.totalSlots) || 0);

    const updated = await Setting.findOneAndUpdate(
      { key },
      {
        key,
        totalSlots: parsedSlots,
        scheduleDays: cleanStringArray(req.body.scheduleDays),
        timeSlots: cleanStringArray(req.body.timeSlots),
        requirements: cleanStringArray(req.body.requirements),
      },
      { new: true, upsert: true, runValidators: true}
    );

    return res.json(updated);
  } catch (err) {
    console.error('❌ PUT /api/assistance/settings/:key error:', err);
    res.status(500).json({ message: 'Failed to update assistance settings.'});
  }
});

// GET /api/assistance/summary
// PUBLIC: Must be unlocked so the public form can calculate remaining slots
router.get('/summary', async (req, res) => {
  try {
    const keys = ['educational', 'financial', 'medical'];
    const [settingsDocs, groupedCounts] = await Promise.all([
      Setting.find({ key: { $in: keys } }).lean(),
      Application.aggregate([
        {
          $match: {
            type: { $in: keys },
            isArchived: { $ne: true },
            status: { $ne: 'Rejected' },
          },
        },
        { $group: { _id: '$type', count: { $sum: 1 } } },
      ]),
    ]);

    const takenMap = {};
    for (const row of groupedCounts) {
      takenMap[row._id] = row.count;
    }

    const summary = {};
    for (const key of keys) {
      const setting = settingsDocs.find((s) => s.key === key);
      const totalSlots = setting ? setting.totalSlots : 0;
      const taken = takenMap[key] || 0;
      summary[key] = {
        totalSlots,
        taken,
        remaining: Math.max(0, totalSlots - taken),
      };
    }

    res.json(summary);
  } catch (err) {
    console.error('❌ GET /api/assistance/summary error:', err);
    return res.status(500).json({ message: 'Failed to load assistance summary.' });
  }
});



module.exports = router;