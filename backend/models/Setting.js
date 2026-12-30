const mongoose = require('mongoose');

const closedDateSchema = new mongoose.Schema(
  {
    date: { type: String, required: true, trim: true }, // YYYY-MM-DD
    reason: {
      type: String,
      trim: true,
      default: 'Holiday / Barangay Hall Closed',
    },
  },
  { _id: false }
);

const settingSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      enum: ['educational', 'financial', 'medical', 'holidays'],
    },
    totalSlots: {
      type: Number,
      default: 0,
      min: 0,
    },
    scheduleDays: {
      type: [String],
      default: ['Mon', 'Wed', 'Fri'],
    },
    timeSlots: {
      type: [String],
      default: [],
    },
    requirements: {
      type: [String],
      default: [],
    },
    closedDates: {
      type: [closedDateSchema],
      default: [],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Setting', settingSchema);