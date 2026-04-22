const mongoose = require("mongoose");

const mediaInquirySchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String },
    jobTitle: { type: String },
    organization: { type: String, required: true },
    mediaType: { type: String, enum: ["print", "tv", "radio", "online"] },
    publicationName: { type: String },
    audienceSize: { type: String },

    inquiryType: {
      type: String,
      enum: ["interview", "press", "collab", "other"],
    },
    deadline: { type: Date },
    subject: { type: String },
    format: { type: String, enum: ["live", "recorded", "written"] },
    distributionChannels: { type: String },
    portfolio: { type: String },
    requests: { type: String },
    additionalInfo: { type: String },

    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    recaptchaToken: { type: String },
    agreedToTerms: { type: Boolean, required: true, default: false },
    agreedToPrivacy: { type: Boolean, required: true, default: false },
    mailingNotMandatory: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model("MediaInquiry", mediaInquirySchema);
