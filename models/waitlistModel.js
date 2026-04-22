const mongoose = require("mongoose");

const waitlistSchema = new mongoose.Schema(
  {
    trip: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Trip",
      required: true,
    },
    week: {
      type: mongoose.Schema.Types.ObjectId,
      required: false,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    country: { type: String, required: true },
    email: { type: String, required: true },
    ipAddress: { type: String, required: true },
    phone: { type: String },
    whatsapp: { type: String },
    gender: { type: String, enum: ["male", "female", "other"] },
    age: { type: Number, min: 18 },
    sport: { type: String, enum: ["ski", "snowboard"] },
    skill: {
      type: String,
      enum: ["beginner", "intermediate", "advanced", "expert"],
    },
    groupSize: { type: Number, default: 1 },
    flexibleDates: { type: Boolean, default: false },
    flexibleDestination: { type: Boolean, default: false },
    comments: { type: String },
    agreedToTerms: { type: Boolean, required: true, default: false },
    agreedToPrivacy: { type: Boolean, required: true, default: false },
    agreeToMailingList: { type: Boolean, default: false },

    // status of waitlist request (not trip status)
    status: {
      type: String,
      enum: ["pending", "confirmed", "rejected"],
      default: "pending",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Waitlist", waitlistSchema);
