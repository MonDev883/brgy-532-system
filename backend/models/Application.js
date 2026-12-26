const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema(
  {
    ref: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    type: {
      type: String,
      required: true,
      enum: ['certificate', 'educational', 'medical', 'financial'],
    },
    docType: {
      type: String,
      default: '',
      trim: true,
    },
    purpose: {
      type: String,
      default: '',
      trim: true,
    },
    fullName: {
      type: String,
      required: true,
      trim: true,
    },
    dob: {
      type: String,
      required: true,
    },
    age: {
      type: Number,
      default: null,
    },
    mobile: {
      type: String,
      required: true,
      trim: true,
    },
    address: {
      type: String,
      required: true,
      trim: true,
    },
    dateStarted: {
      type: String,
      required: true,
    },
    schoolName: {
      type: String,
      default: '',
      trim: true,
    },
    grade: {
      type: String,
      default: '',
      trim: true,
    },
    schoolYear: {
      type: String,
      default: '2025–2026',
      trim: true,
    },
    hospital: {
      type: String,
      default: '',
      trim: true,
    },
    diagnosis: {
      type: String,
      default: '',
      trim: true,
    },
    note: {
      type: String,
      default: '',
      trim: true,
    },
    chosenDate: {
      type: String,
      required: true,
    },
    chosenTime: {
      type: String,
      required: true,
    },
    requirements: {
      type: [String],
      default: [],
    },
    requirementNotes: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    status: {
      type: String,
      default: 'Pending',
      enum: [
        'Pending',
        'Approved',
        'Released',
        'Rejected',
        'Ready for Pickup',
        'Claimed',
      ],
    },
    remarks: {
      type: String,
      default: '',
    },
    privacyConsent: {
      type: Boolean,
      default: false,
    },
    privacyConsentAt: {
      type: Date,
      default: null,
    },
    isArchived: {
    type: Boolean,
    default: false,
  },
  residencyVerified: {
  type: Boolean,
  default: false,
},
meetsSixMonthResidency: {
  type: Boolean,
  default: false,
},
residencyStatus: {
  type: String,
  enum: ['Verified (6+ Months)', 'Verified (Under 6 Months)', 'Unlisted — Verify ID'],
  default: 'Unlisted — Verify ID',
},
matchedResidentId: {
  type: mongoose.Schema.Types.ObjectId,
  ref: 'Resident',
  default: null,
},
  },
  { timestamps: true }
);

applicationSchema.index({ type: 1, isArchived: 1, status: 1 });

module.exports = mongoose.model('Application', applicationSchema);