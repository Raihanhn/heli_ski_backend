const mongoose = require("mongoose");

const weekSchema = new mongoose.Schema({
  weekName: { type: String, trim: true },
  dates: { type: [Date], required: true },
  price: { type: Number, required: true },
  deposit: { type: Number, required: true },
  status: {
    type: String,
    enum: ["bookable", "waitlist"],
    default: "waitlist",
  },
  loyaltyValue: { type: Number, default: 0 },
  loyaltyType: {
    type: String,
    enum: ["percentage", "amount"],
    default: "percentage",
  },
  discountValue: { type: Number, default: 0 },
  discountType: {
    type: String,
    enum: ["percentage", "amount"],
    default: "percentage",
  },
  spotsTotal: { type: Number, required: true },
  fakeInterest: { type: Number, default: 0 },
});

// ✅ Tag Settings Subschema
const tagSchema = new mongoose.Schema(
  {
    tag: { type: String, trim: true }, // Tag text (e.g., "Popular", "New")
    tagPosition: {
      type: String,
      enum: ["top-right", "top-left", "bottom-right", "bottom-left", "center"],
      default: "top-right",
    },
    tagBgColor: {
      type: String,
      default: "#3B82F6", // default blue
    },
    tagTextColor: {
      type: String,
      default: "#FFFFFF", // default white
    },
    tagFontSize: {
      type: String,
      enum: ["text-xs", "text-sm", "text-base", "text-lg"],
      default: "text-base",
    },
  },
  { _id: false } // no separate _id for embedded object
);

// ✅ Gallery Image Subschema
const gallerySchema = new mongoose.Schema(
  {
    image: {
      url: { type: String, required: true },
      public_id: { type: String, required: true },
    },
  },
  { _id: true } // keep _id for individual gallery items
);

const tripSchema = new mongoose.Schema(
  {
    activities: {
      content: { type: String },
      label: { type: String, default: "Activity Details" },
      showOnHome: { type: Boolean, default: false },
    },
    abilities: {
      content: { type: String },
      label: { type: String, default: "Ability Details" },
      showOnHome: { type: Boolean, default: false },
    },
    inclusions: {
      content: { type: String },
      label: { type: String, default: "Inclusion Details" },
      showOnHome: { type: Boolean, default: false },
    },
    packaging: {
      content: { type: String },
      label: { type: String, default: "Packaging List" },
      showOnHome: { type: Boolean, default: false },
    },
    lodging: {
      content: { type: String },
      label: { type: String, default: "Lodging Details" },
      showOnHome: { type: Boolean, default: false },
    },
    amenities: {
      content: { type: String },
      label: { type: String, default: "Amenities" },
      showOnHome: { type: Boolean, default: false },
    },
    itinerary: {
      content: { type: String },
      label: { type: String, default: "Itinerary" },
      showOnHome: { type: Boolean, default: false },
    },
    bookingDetails: {
      content: { type: String },
      label: { type: String, default: "Booking Details" },
      showOnHome: { type: Boolean, default: false },
    },
    destination: { type: String, required: true },
    location: { type: String, required: true },
    slogan: { type: String },
    description: String,
    aboutDescription: String,
    tagSettings: [tagSchema],
    gallery: [gallerySchema],

    weeks: [weekSchema],
    order: { type: Number, default: 0 },
    extras: [String],

    photos: [
      {
        url: String,
        public_id: String,
      },
    ],

    cancelled: { type: Boolean, default: false },
    soldout: { type: Boolean, default: false },
    showOnHome: { type: Boolean, default: false },
    display: { type: Boolean, default: true },

    videos: [
      {
        url: String,
        public_id: String,
      },
    ],

    slug: {
      type: String,
      unique: true,
      trim: true,
      match: /^[a-z0-9-]+$/,
    },
    metaTitle: { type: String, trim: true },
    metaDescription: {
      type: String,
      trim: true,
      maxlength: 160,
    },
    metaKeywords: [String],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Trip", tripSchema);
