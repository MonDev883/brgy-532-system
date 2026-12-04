require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const cors = require('cors');

// Replace your existing app.use(cors()) with this:
app.use(cors({
  origin: [
    'https://brgy-532-system.vercel.app', //Live Vercel Frontend
    'http://127.0.0.1:5173', // For local access for future development
  ],
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  credentials: true
}));

app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ limit: '15mb', extended: true }));

// Basic Health Check Route
app.get('/', (req, res) => {
  res.json({ message: 'Barangay 532 System API is running!' });
});

// Import Auth Middleware
const { protect } = require('./middleware/authMiddleware');

// Public Routes (Anyone can access)
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/residents', require('./routes/residentRoutes')); 

// We create a specific public route for submitting forms (POST /api/requests)
// and lock everything else down.
app.use('/api/requests', require('./routes/requestRoutes'));
app.use('/api/assistance', require('./routes/assistanceRoutes'));

// Protected Routes (Only Secretary can access)
app.use('/api/blotters', protect, require('./routes/blotterRoutes'));

// Database Connection & Server Start
const PORT = process.env.PORT || 5000;
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('✅ Connected to MongoDB (Barangay 532 DB)');
    app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
  })
  .catch((err) => console.error('❌ MongoDB connection error:', err));