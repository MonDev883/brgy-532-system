require('dotenv').config();
const mongoose = require('mongoose');
const Admin = require('./models/Admin'); 

async function deleteStaffAccounts() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to Database...');

    // This deletes every account where the role is NOT 'Secretary'
    const result = await Admin.deleteMany({ role: { $ne: 'Secretary' } });

    console.log(`✅ Successfully deleted ${result.deletedCount} staff accounts!`);
    process.exit();
  } catch (err) {
    console.error('Error deleting accounts:', err);
    process.exit(1);
  }
}

deleteStaffAccounts();