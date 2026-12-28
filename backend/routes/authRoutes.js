const express = require('express');
const { rateLimit } = require('express-rate-limit');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');

// IMPORT YOUR SECURITY MIDDLEWARE HERE
const { protect, authorizeRoles } = require('../middleware/authMiddleware');
const ALLOWED_ROLES = ['Staff', 'Secretary', 'Captain'];

// Strict rate limiter to prevent brute-force login attacks
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 8,                   // max 8 failed attempts per IP per 15 mins
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many failed login attempts. Please try again in 15 minutes.' }
});

// 1. POST /api/auth/login - Public Login Route (RESTORED)
router.post('/login', loginLimiter, async (req, res) => {
  try {
    const { username, password } = req.body || {};

    if (
      typeof username !== 'string' ||
      typeof password !== 'string' ||
      !username.trim() ||
      !password
    ) {
      return res.status(400).json({ message: 'Username and password are required.' });
    }

    const admin = await Admin.findOne({ username: username.trim() });

    if (admin && (await bcrypt.compare(password, admin.password))) {
      const token = jwt.sign(
        { id: admin._id, role: admin.role },
        process.env.JWT_SECRET,
        { expiresIn: '12h' }
      );
      return res.json({ token, username: admin.username, role: admin.role });
    }

    return res.status(401).json({ message: 'Invalid username or password' });
  } catch (err) {
    console.log("❌ LOGIN ERROR:", err);
    return res.status(500).json({ message: 'Server error during login.' });
  }
});

// 2. GET /api/auth/users - Fetch all staff accounts (Protected)
router.get('/users', protect, authorizeRoles('Secretary', 'Captain', 'Secretary (Full Admin)'), async (req, res) => {
  try {
    const users = await Admin.find({}).select('-password').sort({ createAt: -1 });
    return res.json(users);
  } catch (err) {
    console.error('❌ FETCH USERS ERROR:', err);
    res.status(500).json({ message: 'Failed to fetch users.' });
  }
});

// 3. POST /api/auth/register - Create a new staff account (Protected)
router.post('/register', protect, authorizeRoles('Secretary', 'Captain', 'Secretary (Full Admin)'), async (req, res) => {
  try {
    const { username, password, role } = req.body || {};

    if (typeof username !== 'string' || !username.trim()) {
      return res.status(400).json({ message: 'Valid username is required.' });
    }

    if (typeof password !== 'string' || password.length < 8) {
      return res.status(400).json({ message: 'Password must be at least 8 characters long.' });
    }

    const cleanUsername = username.trim();
    const assignedRole = role ? String(role).trim() : 'Staff';

    if (!ALLOWED_ROLES.includes(assignedRole)) {
      return res.status(400).json({
        message: `Invalid role. Allowed roles: ${ALLOWED_ROLES.join(', ')}.`
      });
    }

    const existing = await Admin.findOne({ username: cleanUsername });
    if (existing) {
      return res.status(400).json({ message: 'Username is already taken' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = await Admin.create({
      username: cleanUsername,
      password: hashedPassword,
      role: assignedRole
    });

    res.status(201).json({
      message: 'Account created successfully!',
      user: { _id: newUser._id, username: newUser.username, role: newUser.role }
    });
  } catch (err) {
    console.error('❌ REGISTER CRASH DETAILS:', err);
    return res.status(500).json({ message: 'Failed to create account.' });
  }
});

module.exports = router;