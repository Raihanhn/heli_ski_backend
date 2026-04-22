const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    trip: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Trip",
      required: true,
    },
    week: {
      type: mongoose.Schema.Types.ObjectId,
      required: false,
    },
    orderId: {
      type: String,
      required: true,
      unique: true,
    },
    status: {
      type: String,
      enum: ["NEW", "CREATED", "PENDING", "COMPLETED", "FAILED", "CANCELED"],
      default: "NEW",
    },
    booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Booking",
    },
    amount: {
      type: Number,
      required: true,
    },
    paymentMethod: {
      type: String,
      enum: ["PAYPAL", "COINBASE"],
      required: true,
    },
    currency: {
      type: String,
      default: "USD",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Payment", paymentSchema);
