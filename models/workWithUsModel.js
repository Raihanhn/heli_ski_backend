const mongoose = require("mongoose");

const WorkWithUs = new mongoose.Schema(
  {
    // Basic Info
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true },
    location: { type: String },
    nationality: { type: String },

    // Job Details
    position: { type: String, required: true },
    department: { type: String },
    experience: { type: String },
    employmentStatus: { type: String },
    startDate: { type: String },
    salary: { type: String },

    // Eligibility
    authorization: { type: String }, // work authorization
    relocate: { type: String }, // willingness to relocate

    // Social Links
    linkedin: { type: String },
    instagram: { type: String },
    twitter: { type: String },
    portfolio: { type: String },

    // Skills & Languages
    languages: { type: [String] },
    skills: { type: [String] },

    // Additional Details
    motivation: { type: String },
    additionalInfo: { type: String },

    // Files (Cloudinary URLs)
    resume: {
      url: { type: String },
      public_id: { type: String },
    },
    coverLetter: {
      url: { type: String },
      public_id: { type: String },
    },

    // Status
    status: {
      type: String,
      enum: ["pending", "reviewed", "rejected", "accepted"],
      default: "pending",
    },

    // User ID (optional)
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    // Terms Agreement
    agreedToTerms: { type: Boolean, required: true, default: false },
    agreedToPrivacy: { type: Boolean, required: true, default: false },
    mailingNotMandatory: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model("WorkWithUs", WorkWithUs);
