require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Admin = require('./models/Admin');

async function seedAdmin() {
  const username = process.env.SEED_ADMIN_USERNAME;
  const password = process.env.SEED_ADMIN_PASSWORD;

  if (!process.env.MONGO_URI) {
    console.error('MONGO_URI is required.');
    process.exit(1);
  }

  if (!username || !password) {
    console.error('SEED_ADMIN_USERNAME and SEED_ADMIN_PASSWORD are required.');
    process.exit(1);
  }

  if (password.length < 12) {
    console.error('SEED_ADMIN_PASSWORD must be at least 12 characters.');
    process.exit(1);
  }

  try {
    await mongoose.connect(process.env.MONGO_URI);

    const existingAdmin = await Admin.findOne({ username });
    if (existingAdmin) {
      console.log('Seed admin account already exists. No changes made.');
      await mongoose.disconnect();
      process.exit(0);
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    await Admin.create({
      username,
      password: hashedPassword,
      role: 'Secretary',
    });

    console.log('Seed Secretary account created.');
    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('Seed admin failed:', err.message);
    await mongoose.disconnect();
    process.exit(1);
  }
}

seedAdmin();