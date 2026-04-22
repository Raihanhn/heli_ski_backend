const mongoose = require("mongoose");

const homeWaitlistSchema = new mongoose.Schema(
  {
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    country: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true },
    whatsapp: { type: String },
    gender: {
      type: String,
      enum: ["male", "female", "other"],
      default: "other",
    },
    age: { type: Number, min: 18 },
    sport: { type: String, enum: ["ski", "snowboard"], default: "ski" },
    skill: {
      type: String,
      enum: ["beginner", "intermediate", "advanced", "expert"],
      default: "beginner",
    },
    groupSize: { type: Number },
    preferredDestinations: [{ type: String }],
    preferredDates: { type: String, required: true },
    numHellDays: { type: String },
    comments: { type: String },
    agreedToTerms: { type: Boolean, required: true, default: false },
    agreedToPrivacy: { type: Boolean, required: true, default: false },
    mailingNotMandatory: { type: Boolean, default: false },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("HomeWaitlist", homeWaitlistSchema);
