const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  trip: { type: mongoose.Schema.Types.ObjectId, ref: "Trip", required: true },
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
  ipAddress: { type: String, required: true },
  agreedToTerms: { type: Boolean, required: true, default: false },
  agreedToPrivacy: { type: Boolean, required: true, default: false },
  mailingNotMandatory: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Booking", bookingSchema);
