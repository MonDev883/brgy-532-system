const mongoose = require('mongoose');

const settingSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      enum: ['educational', 'financial', 'medical'],
    },
    totalSlots: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
    scheduleDays: {
      type: [String],
      default: ['Mon', 'Wed', 'Fri'],
    },
    timeSlots: {
      type: [String],
      default: [
        'Morning Batch • 08:00 AM - 09:00 AM',
        'Morning Batch • 10:00 AM - 11:00 AM',
        'Afternoon Batch • 01:00 PM - 02:00 PM',
        'Afternoon Batch • 02:00 PM - 03:00 PM',
      ],
    },
    requirements: {
      type: [String],
      default: [],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Setting', settingSchema);