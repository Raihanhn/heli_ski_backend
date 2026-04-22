const mongoose = require("mongoose");

const dealBookingSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  deal: { type: mongoose.Schema.Types.ObjectId, ref: "Deal", required: true },
  week: { type: mongoose.Schema.Types.ObjectId, required: true },
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  participants: { type: Number, default: 1 },
  amount: { type: Number, required: true },
  remainingAmount: { type: Number, required: true },
  couponCode: String,
  couponDiscount: Number,
  paymentMethod: { type: String, enum: ["PAYPAL", "CRYPTO"], required: true },
  paymentStatus: {
    type: String,
    enum: ["NEW", "CREATED", "PENDING", "COMPLETED", "FAILED", "CANCELED"],
    default: "CREATED",
  },
  orderId: { type: String, default: null },
  referralCodeUsed: { type: String, default: null },
  creditsUsed: {
    type: Number,
    default: 0,
  },
  ipAddress: { type: String, required: false },
  agreedToTerms: { type: Boolean, required: true, default: false },
  agreedToPrivacy: { type: Boolean, required: true, default: false },
  mailingNotMandatory: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

// ✅ Pre-save middleware to update updatedAt
dealBookingSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

module.exports = mongoose.model("Deal_Booking", dealBookingSchema);
