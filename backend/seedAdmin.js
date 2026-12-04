require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Admin = require('./models/Admin');

async function seedEmployer() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to Database...');

    // Check if employer account already exists
    const existingEmployer = await Admin.findOne({ username: 'employer' });
    if (existingEmployer) {
      console.log('✅ Employer account already exists.');
      process.exit();
    }

    // Hash the professional password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('Portfolio2026', salt);

    // Create the employer with the Secretary role for full access
    await Admin.create({
      username: 'employer',
      password: hashedPassword,
      role: 'Secretary',
    });

    console.log('✅ Employer account created successfully!');
    console.log('Username: employer');
    console.log('Password: Portfolio2026');
    process.exit();
  } catch (err) {
    console.error('Error creating employer:', err);
    process.exit(1);
  }
}

seedEmployer();