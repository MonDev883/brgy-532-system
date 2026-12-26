require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');

// Initialize the Express application
const app = express();
app.set('trust proxy', 1);
app.use(helmet());

const allowedOrigins = [
  'https://brgy-532-system.vercel.app', // Live Vercel Frontend
  'http://127.0.0.1:5173',              // Local dev
  'http://localhost:5173',              // Local Vite Frontend
  process.env.FRONTEND_URL              // Optional extra domain from Render env
].filter(Boolean);

app.use(cors({
  origin: allowedOrigins,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  credentials: true
}));

// Use '1mb' if text-only, or '5mb' if uploading base64 images
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ limit: '5mb', extended: true }));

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
app.use('/api/blotters', require('./routes/blotterRoutes'));

// Database Connection & Server Start
const PORT = process.env.PORT || 5000;
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('✅ Connected to MongoDB (Barangay 532 DB)');
    app.listen(PORT, '0.0.0.0', () => 
    console.log(`🚀 Server running on http://localhost:${PORT}`));
  })
  .catch((err) => console.error('❌ MongoDB connection error:', err));