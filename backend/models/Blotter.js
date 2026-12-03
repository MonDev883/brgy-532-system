const mongoose = require('mongoose');

const blotterSchema = new mongoose.Schema(
  {
    caseNo: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    complainant: {
      type: String,
      required: true,
      trim: true,
    },
    isArchived: {
    type: Boolean,
    default: false,
  },
    complainantAddress: {
      type: String,
      default: '',
      trim: true,
    },
    complainantContact: {
      type: String,
      default: '',
      trim: true,
      match: [/^$|^09\d{9}$/, "Contact number must start with 09 and be exactly 11 digits. "]
    },
    respondent: {
      type: String,
      required: true,
      trim: true,
    },
    respondentAddress: {
      type: String,
      default: '',
      trim: true,
    },
    respondentContact: {
      type: String,
      default: '',
      trim: true,
      match: [/^$|^09\d{9}$/, "Contact number must start with 09 and be exactly 11 digits. "]
    },
    date: {
      type: String,
      required: true,
    },
    time: {
      type: String,
      default: '',
      trim: true,
    },
    place: {
      type: String,
      required: true,
      trim: true,
    },
    narrative: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      default: 'Recorded',
      enum: ['Recorded', 'Settled', 'Endorsed to Lupon'],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Blotter', blotterSchema);