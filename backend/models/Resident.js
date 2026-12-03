const mongoose = require('mongoose');

const residentSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: true,
      trim: true,
    },
    middleName: {
      type: String,
      default: '',
      trim: true,
    },
    lastName: {
      type: String,
      required: true,
      trim: true,
    },
    dob: {
      type: String,
      default: '',
    },
    mobile: {
      type: String,
      default: '',
      trim: true,
    },
    contactNo: {
      type: String,
      default: '',
      trim: true,
    },
    houseNo: {
      type: String,
      default: '',
      trim: true,
    },
    street: {
      type: String,
      default: '',
      trim: true,
    },
    streetName: {
      type: String,
      default: '',
      trim: true,
    },
    dateStarted: {
      type: String,
      default: '',
    },
    dateStartedResidency: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Resident', residentSchema);