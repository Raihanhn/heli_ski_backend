const mongoose = require("mongoose");

const partnershipSchema = new mongoose.Schema(
  {
    companyName: { type: String, required: true },
    contactName: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String },
    operatingLocation: { type: String, required: true },
    website: { type: String },
    yearsInBusiness: { type: String },
    seasonalOperation: { type: String },
    certifications: { type: String },
    operationDescription: { type: String },
    partnershipGoals: { type: String },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    agreedToTerms: { type: Boolean, required: true, default: false },
    agreedToPrivacy: { type: Boolean, required: true, default: false },
    mailingNotMandatory: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Partnership", partnershipSchema);
