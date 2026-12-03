export const initialSettings = {
  educational: {
    label: "Educational Assistance",
    totalSlots: 30,
    scheduleDays: ["Mon", "Wed", "Fri"],
    requirements: ["Certificate of Enrollment", "School ID", "Certificate of Indigency"]
  },
  medical: {
    label: "Medical Assistance",
    totalSlots: 20,
    scheduleDays: ["Mon", "Wed", "Fri"],
    requirements: ["Medical Certificate", "Prescription", "Certificate of Indigency"]
  },
  financial: {
    label: "Financial Assistance",
    totalSlots: 20,
    scheduleDays: ["Mon", "Wed", "Fri"],
    requirements: ["Valid ID", "Certificate of Indigency"]
  }
}

export const certificateTypes = [
  "Certificate of Indigency",
  "Barangay Clearance",
  "Certificate of Residency",
  "First Time Job Seeker (RA 11261)",
  "Barangay Business Permit"
]