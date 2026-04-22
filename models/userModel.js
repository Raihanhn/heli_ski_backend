const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    phone: {
      type: String,
      index: true,
      trim: true,
    },
    password: {
      type: String,
      // required: true,
    },
    location: {
      type: String,
      trim: true,
    },
    emailNotification: {
      type: Boolean,
      default: true,
    },
    agreeToTerms: {
      type: Boolean,
      default: false,
    },
    role: {
      type: String,
      enum: ["admin", "subadmin", "user"],
      default: "user",
    },
    permissions: {
      type: Map,
      of: [String],
      default: {},
    },
    credits: {
      type: Number,
      default: 0,
    },
    creditsExpiryDate: {
      type: Date,
      default: null,
    },
    // Email verification fields
    isVerified: {
      type: Boolean,
      default: false,
    },
    verificationToken: {
      type: String,
    },
    verificationTokenExpires: {
      type: Date,
    },
    verificationCode: {
      type: String,
    },
    verificationCodeExpires: {
      type: Date,
    },
    // Password reset fields
    resetPasswordToken: {
      type: String,
    },
    resetPasswordExpires: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("User", userSchema);