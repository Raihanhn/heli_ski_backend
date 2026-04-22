const mongoose = require("mongoose");

const influencerSchema = new mongoose.Schema(
  {
    // Personal Info
    fullName: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String },
    country: { type: String },
    location: { type: String },

    // Social Media
    instagramHandle: { type: String },
    instagramFollowers: { type: String },
    tiktokHandle: { type: String },
    tiktokFollowers: { type: String },
    youtubeChannel: { type: String },
    youtubeSubs: { type: String },
    otherPlatforms: { type: String },

    // Audience
    ageGroup: { type: String },
    audienceCountry: { type: String },
    niche: { type: String },

    // Experience
    collaborations: { type: String },
    destination: { type: String },
    availableDates: { type: String },
    deliverables: { type: String },

    // Upload (Cloudinary file)
    analytics: {
      url: { type: String },
      public_id: { type: String },
    },

    // Motivation
    reason: { type: String },

    // User ID (optional)
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    // reCAPTCHA
    recaptchaToken: { type: String },

    // Terms Agreement
    agreedToTerms: { type: Boolean, required: true, default: false },
    agreedToPrivacy: { type: Boolean, required: true, default: false },
    mailingNotMandatory: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Influencer", influencerSchema);
