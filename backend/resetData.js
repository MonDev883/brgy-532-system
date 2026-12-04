require('dotenv').config();
const mongoose = require('mongoose');

// Import your actual models based on your folder structure
const Resident = require('./models/Resident');
const Blotter = require('./models/Blotter');
const Application = require('./models/Application');

async function wipeDatabase() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to Database...');

    // This empties the collections completely
    await Resident.deleteMany({});
    await Blotter.deleteMany({});
    await Application.deleteMany({});
    
    console.log('✅ All residents, blotters, and applications have been wiped!');
    console.log('✅ Admin accounts and settings were kept safe.');
    process.exit();
  } catch (err) {
    console.error('Error wiping database:', err);
    process.exit(1);
  }
}

wipeDatabase();