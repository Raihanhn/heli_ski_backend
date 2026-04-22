const mongoose = require("mongoose");

const subscribeSchema = new mongoose.Schema({
  // Personal Details
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
  },
  firstName: {
    type: String,
    required: [true, "First name is required"],
    trim: true,
  },
  lastName: {
    type: String,
    required: [true, "Last name is required"],
    trim: true,
  },
  email: {
    type: String,
    required: [true, "Email is required"],
    trim: true,
    lowercase: true,
    unique: true,
    match: [
      /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
      "Please enter a valid email",
    ],
  },
  phone: {
    type: String,
    required: [true, "Phone number is required"],
    trim: true,
  },
  whatsapp: {
    type: String,
    trim: true,
  },
  country: {
    type: String,
    required: [true, "Country is required"],
    trim: true,
  },
  gender: {
    type: String,
    enum: ["male", "female", "other"],
    default: "male",
  },
  age: {
    type: Number,
  },

  // Skiing Details
  skillLevel: {
    type: String,
    required: [true, "Skill level is required"],
    enum: ["beginner", "intermediate", "advanced", "expert"],
  },
  hasHeliskiExp: {
    type: Boolean,
    default: false,
  },

  // Trip Preferences
  numPeople: {
    type: Number,
    required: [true, "Number of people is required"],
    min: [1, "At least 1 person required"],
  },
  numHellDays: {
    type: String,
  },
  preferredDates: {
    type: String,
    trim: true,
  },
  preferredDestinations: [
    {
      type: String,
      enum: ["canada", "alaska", "japan", "switzerland", "chile", "argentina", "iceland", "Greenland"],
    },
  ],

  // Readiness to Go
  readiness: {
    type: String,
    required: [true, "Travel readiness is required"],
    enum: [
      "already-packed",
      "within-few-days",
      "within-week",
      "within-month",
      "don't-know",
    ],
  },
  flexibleWithDestination: {
    type: Boolean,
    default: false,
  },

  // Additional Notes
  specialNotes: {
    type: String,
    trim: true,
  },

  // Payment Information (Expanded to store detailed payment data)
  paymentMethod: {
    type: String,
    enum: ["PAYPAL", "CRYPTO", null],
    default: null,
  },
  paymentStatus: {
    type: String,
    enum: ["NEW", "CREATED", "PENDING", "COMPLETED", "FAILED", "CANCELED"],
    default: "CREATED",
  },
  payableAmount: {
    type: Number,
    default: 0,
  },
  transactionId: {
    type: String,
    trim: true,
  },
  paymentData: {
    type: Object, // Stores detailed payment response (e.g., PayPal capture result or Coinbase charge data)
    default: {},
  },
  cryptoAddress: {
    type: Object, // Stores crypto payment addresses if applicable
    default: {},
  },
  paidAt: {
    type: Date,
  },

  // Subscription Status with Auto-Expiry
  subscribeStatus: {
    type: String,
    enum: ["active", "inactive", "cancelled", "expired"],
    default: "active",
  },

  // Subscription Expiry Management
  subscriptionStartDate: {
    type: Date,
    default: null,
  },
  subscriptionEndDate: {
    type: Date,
    default: null,
  },
  isAutoRenew: {
    type: Boolean,
    default: false,
  },

  // Application Status
  status: {
    type: String,
    enum: ["new", "contacted", "approved", "rejected", "expired"],
    default: "new",
  },

  // Terms & Conditions
  agreedToTerms: {
    type: Boolean,
    required: [true, "You must agree to the Terms & Conditions"],
    default: false,
  },
  agreedToPrivacyPolicy: {
    type: Boolean,
    required: [true, "You must agree to the Privacy Policy"],
    default: false,
  },
  agreeToMailingList: {
    type: Boolean,
    required: [true, "You must agree to joining the mailing list"],
    default: false,
  },

  // Timestamps
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

// ✅ Virtual for checking if subscription is expired
subscribeSchema.virtual("isExpired").get(function () {
  if (this.subscriptionEndDate && this.subscribeStatus === "active") {
    return new Date() > this.subscriptionEndDate;
  }
  return false;
});

// ✅ Virtual for days remaining in subscription
subscribeSchema.virtual("daysRemaining").get(function () {
  if (this.subscriptionEndDate && this.subscribeStatus === "active") {
    const now = new Date();
    const end = new Date(this.subscriptionEndDate);
    const diffTime = end - now;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return Math.max(0, diffDays);
  }
  return 0;
});

// ✅ Pre-save middleware to update subscription status based on dates
subscribeSchema.pre("save", function (next) {
  this.updatedAt = Date.now();

  // Auto-update subscription status if expired
  if (
    this.subscriptionEndDate &&
    new Date() > this.subscriptionEndDate &&
    this.subscribeStatus === "active"
  ) {
    this.subscribeStatus = "expired";
    this.status = "expired";
  }

  next();
});

// ✅ Static method to check and expire old subscriptions
subscribeSchema.statics.expireOldSubscriptions = async function () {
  const oneYearAgo = new Date();
  oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);

  const result = await this.updateMany(
    {
      $or: [
        {
          subscriptionEndDate: { $lt: new Date() },
          subscribeStatus: "active",
        },
        {
          createdAt: { $lt: oneYearAgo },
          subscribeStatus: "active",
          subscriptionEndDate: null,
        },
      ],
    },
    {
      $set: {
        subscribeStatus: "expired",
        status: "expired",
      },
    }
  );

  console.log(`✅ Expired ${result.modifiedCount} old subscriptions`);
  return result;
};

// ✅ Instance method to activate subscription for one year
subscribeSchema.methods.activateSubscription = function () {
  const startDate = new Date();
  const endDate = new Date();
  endDate.setFullYear(endDate.getFullYear() + 1);

  this.subscriptionStartDate = startDate;
  this.subscriptionEndDate = endDate;
  this.subscribeStatus = "active";
  this.status = "approved";
  this.paidAt = new Date();

  return this.save();
};

// ✅ Instance method to check subscription validity
// Note: "active" = payment completed and active
//       "cancelled" = user cancelled but still has access until expiry
//       "inactive" = payment pending (no access)
//       "expired" = subscription expired (no access)
subscribeSchema.methods.isSubscriptionValid = function () {
  // Only "active" subscriptions are considered valid (payment completed)
  if (this.subscribeStatus !== "active") return false;

  if (this.subscriptionEndDate) {
    return new Date() <= this.subscriptionEndDate;
  }

  // Fallback: if no end date, check if created within last year
  const oneYearAgo = new Date();
  oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);
  return this.createdAt >= oneYearAgo;
};

module.exports = mongoose.model("Subscribe", subscribeSchema);
