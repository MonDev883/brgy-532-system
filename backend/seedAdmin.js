require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Admin = require('./models/Admin');

async function seedAdmin() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to Database...');

    // Check if admin already exists
    const existingAdmin = await Admin.findOne({ username: 'brgy532admin' });
    if (existingAdmin) {
      // Give the existing admin the Secretary role in case it didn't have one
      existingAdmin.role = 'Secretary';
      await existingAdmin.save();
      console.log('✅ Admin account already exists. Role updated to Secretary.');
      process.exit();
    }

    // Hash the default password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('Sampaloc@2026', salt);

    // Create the admin with the Secretary role
    await Admin.create({
      username: 'brgy532admin',
      password: hashedPassword,
      role: 'Secretary',
    });

    console.log('✅ Official Admin account created successfully!');
    console.log('Username: brgy532admin');
    console.log('Password: Sampaloc@2026');
    console.log('Role: Secretary');
    process.exit();
  } catch (err) {
    console.error('Error creating admin:', err);
    process.exit(1);
  }
}

seedAdmin();