const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');

// IMPORT YOUR SECURITY MIDDLEWARE HERE
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

// 1. POST /api/auth/login - Public Login Route (RESTORED)
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    const admin = await Admin.findOne({ username });

    if (admin && (await bcrypt.compare(password, admin.password))) {
      const token = jwt.sign(
        { id: admin._id, role: admin.role }, 
        process.env.JWT_SECRET, 
        { expiresIn: '12h' }
      );
      res.json({ token, username: admin.username, role: admin.role });
    } else {
      res.status(401).json({ message: 'Invalid username or password' });
    }
  } catch (err) {
    console.log("❌ LOGIN ERROR:", err);
    res.status(500).json({ message: 'Server error during login', error: err.message });
  }
});

// 2. GET /api/auth/users - Fetch all staff accounts
router.get('/users', protect, authorizeRoles('Secretary', 'Secretary (Full Admin)'), async (req, res) => {
  try {
    const users = await Admin.find({}).select('-password'); 
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch users', error: err.message });
  }
});

// 3. POST /api/auth/register - Create a new staff account
router.post('/register', protect, authorizeRoles('Secretary', 'Secretary (Full Admin)'), async (req, res) => {
  try {
    const { username, password, role } = req.body;

    const existing = await Admin.findOne({ username });
    if (existing) {
      return res.status(400).json({ message: 'Username is already taken' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = await Admin.create({
      username,
      password: hashedPassword,
      role: role || 'General Staff'
    });

    res.status(201).json({ 
      message: 'Account created successfully!', 
      user: { username: newUser.username, role: newUser.role } 
    });
  } catch (err) {
    console.log("\n❌ REGISTER CRASH DETAILS:", err);
    res.status(500).json({ message: 'Failed to create account', error: err.message });
  }
});

module.exports = router;