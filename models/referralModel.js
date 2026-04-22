const mongoose = require("mongoose");

const referralSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    link: { type: String, required: true },
    discount: { type: Number, required: true },
    agentCredit: { type: Number, required: true },
    bookings: { type: Number, default: 0 },
    expiry: { type: Date, required: true },
    isActive: { type: Boolean, default: true },
    pageType: { type: String, enum: ["trip", "deal"], default: "trip" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Referral", referralSchema);
