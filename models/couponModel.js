const mongoose = require("mongoose");

const couponSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    type: {
      type: String,
      enum: ["percentage", "fixed"],
      required: true,
    },
    value: {
      type: Number,
      required: true,
      min: 0,
    },
    expiry: {
      type: Date,
      required: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    // New fields for trip and week specificity
    trip: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Trip",
      default: null,
    },
    week: {
      type: mongoose.Schema.Types.ObjectId,
      // This will reference the week within a trip
      default: null,
    },
    // Optional: Store trip and week details for easier querying
    tripDetails: {
      destination: String,
      location: String,
    },
    weekDetails: {
      dates: {
        start: Date,
        end: Date,
      },
      price: Number,
    },
  },
  {
    timestamps: true,
  }
);



// Virtual to check if coupon is expired
couponSchema.virtual("isExpired").get(function () {
  return this.expiry < new Date();
});

// Method to check if coupon is valid
couponSchema.methods.isValid = function () {
  return this.isActive && !this.isExpired;
};

// Pre-save middleware to auto-uppercase code and validate value limits
couponSchema.pre("save", function (next) {
  // Convert code to uppercase
  if (this.code) {
    this.code = this.code.toUpperCase().trim();
  }

  // Validate percentage value doesn't exceed 100
  if (this.type === "percentage" && this.value > 100) {
    return next(new Error("Percentage value cannot exceed 100"));
  }

  next();
});

// Static method to find valid coupons for a specific trip/week
couponSchema.statics.findValidCoupons = function (
  tripId = null,
  weekId = null
) {
  const query = {
    isActive: true,
    expiry: { $gte: new Date() },
  };

  // If tripId is provided, find coupons for that trip or general coupons
  if (tripId) {
    query.$or = [
      { trip: null }, // General coupons
      { trip: tripId }, // Trip-specific coupons
    ];

    // If weekId is also provided, include week-specific coupons
    if (weekId) {
      query.$or.push({ week: weekId });
    }
  } else {
    // If no trip specified, only get general coupons
    query.trip = null;
    query.week = null;
  }

  return this.find(query);
};

module.exports = mongoose.model("Coupon", couponSchema);
