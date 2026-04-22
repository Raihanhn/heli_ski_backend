const mongoose = require("mongoose");

const registrationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    // Section 1: Personal Information
    firstName: {
      type: String,
      trim: true,
      default: "",
    },
    lastName: {
      type: String,
      trim: true,
      default: "",
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: "",
    },
    phone: {
      type: String,
      trim: true,
      default: "",
    },
    dateOfBirth: {
      type: Date,
      default: null,
    },
    height: {
      type: Number,
      min: [0, "Height must be a positive number"],
    },
    weight: {
      type: Number,
      min: [0, "Weight must be a positive number"],
    },
    nationality: {
      type: String,
      trim: true,
      default: "",
    },
    passportNumber: {
      type: String,
      trim: true,
      default: "",
    },
    passportExpiryDate: {
      type: Date,
      default: null,
    },
    homeAddress: {
      type: String,
      trim: true,
      default: "",
    },
    postalCode: {
      type: String,
      trim: true,
      default: "",
    },
    city: {
      type: String,
      trim: true,
      default: "",
    },
    provinceState: {
      type: String,
      trim: true,
      default: "",
    },
    country: {
      type: String,
      trim: true,
      default: "",
    },
    
    // Section 2: Trip and Accommodation Details
    tripName: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Trip",
      default: null,
    },
    skiStartDate: {
      type: Date,
      default: null,
    },
    skiEndDate: {
      type: Date,
      default: null,
    },
    arrivalDate: {
      type: Date,
      default: null,
    },
    departureDate: {
      type: Date,
      default: null,
    },
    accommodationStatus: {
      type: String,
      enum: ["arranged-by-solo", "want-solo-to-arrange", "self-arranged"],
      default: null,
      required: false,
    },
    accommodationName: {
      type: String,
      trim: true,
      default: "",
    },
    accommodationAddress: {
      type: String,
      trim: true,
      default: "",
    },
    accommodationGoogleMaps: {
      type: String,
      trim: true,
      default: "",
    },
    
    // Section 3: Skier or Rider Information
    riderType: {
      type: String,
      enum: ["alpine-ski", "snowboard"],
      default: null,
      required: false,
    },
    abilityLevel: {
      type: String,
      enum: ["intermediate", "advanced", "expert"],
      default: null,
      required: false,
    },
    daysPerYearOnSnow: {
      type: Number,
      default: 0,
    },
    daysOnSnowThisSeason: {
      type: Number,
      default: 0,
    },
    hasDoneHeliSkiing: {
      type: String,
      enum: ["yes", "no"],
      default: "",
    },
    heliSkiingLocation: {
      type: String,
      trim: true,
      default: "",
    },
    knowsAvalancheAirbag: {
      type: String,
      enum: ["yes", "no"],
      default: "",
    },
    hasAvalancheCourse: {
      type: String,
      enum: ["yes", "no"],
      default: "",
    },
    avalancheCourseDetails: {
      type: String,
      trim: true,
      default: "",
    },
    
    // Section 4: Equipment Information
    bringingOwnEquipment: {
      type: String,
      enum: ["yes", "no"],
      default: "",
    },
    ownEquipmentType: {
      type: String,
      trim: true,
      default: "",
    },
    ownEquipmentBrand: {
      type: String,
      trim: true,
      default: "",
    },
    hasAirbagBackpack: {
      type: String,
      enum: ["yes", "no"],
      default: undefined,
      required: false,
    },
    rentingSkis: {
      type: Boolean,
      default: false,
    },
    rentingSnowboard: {
      type: Boolean,
      default: false,
    },
    rentingBoots: {
      type: Boolean,
      default: false,
    },
    rentingPoles: {
      type: Boolean,
      default: false,
    },
    rentingAvalancheGear: {
      type: Boolean,
      default: false,
    },
    rentingAirbagSystem: {
      type: Boolean,
      default: false,
    },
    shoeSize: {
      type: String,
      trim: true,
      default: "",
    },
    
    // Section 5: Altitude & Physical Tolerance
    hasAltitudeSickness: {
      type: String,
      enum: ["yes", "no"],
      default: "",
    },
    hasBreathingProblems: {
      type: String,
      enum: ["yes", "no"],
      default: "",
    },
    hasConditionLimitingExercise: {
      type: String,
      enum: ["yes", "no"],
      default: "",
    },
    requiresOxygen: {
      type: String,
      enum: ["yes", "no"],
      default: "",
    },
    
    // Section 6: Medical & Health Information
    emergencyContactName: {
      type: String,
      trim: true,
      default: "",
    },
    emergencyContactRelationship: {
      type: String,
      trim: true,
      default: "",
    },
    emergencyContactPhone: {
      type: String,
      trim: true,
      default: "",
    },
    emergencyContactAddress: {
      type: String,
      trim: true,
      default: "",
    },
    hasMedicalConditions: {
      type: String,
      enum: ["yes", "no"],
      default: "",
    },
    medicalConditionsDescription: {
      type: String,
      trim: true,
      default: "",
    },
    hasPastSurgeries: {
      type: String,
      enum: ["yes", "no"],
      default: "",
    },
    pastSurgeriesDetails: {
      type: String,
      trim: true,
      default: "",
    },
    cardiovascularIssues: {
      type: [String],
      default: [],
    },
    cardiovascularOther: {
      type: String,
      trim: true,
      default: "",
    },
    respiratoryIssues: {
      type: [String],
      default: [],
    },
    respiratoryOther: {
      type: String,
      trim: true,
      default: "",
    },
    neurologicalIssues: {
      type: [String],
      default: [],
    },
    neurologicalOther: {
      type: String,
      trim: true,
      default: "",
    },
    mentalHealthConditions: {
      type: [String],
      default: [],
    },
    mentalHealthOther: {
      type: String,
      trim: true,
      default: "",
    },
    hasBalanceMobilityIssues: {
      type: String,
      enum: ["yes", "no"],
      default: "",
    },
    balanceMobilityDetails: {
      type: String,
      trim: true,
      default: "",
    },
    takingMedications: {
      type: String,
      enum: ["yes", "no"],
      default: "",
    },
    medicationsList: {
      type: String,
      trim: true,
      default: "",
    },
    hasMedicationAllergies: {
      type: String,
      enum: ["yes", "no"],
      default: "",
    },
    medicationAllergiesList: {
      type: String,
      trim: true,
      default: "",
    },
    carriesEpiPen: {
      type: String,
      enum: ["yes", "no"],
      default: "",
    },
    hasHelicopterFlyingCondition: {
      type: String,
      enum: ["yes", "no"],
      default: "",
    },
    helicopterFlyingConditionDetails: {
      type: String,
      trim: true,
      default: "",
    },
    
    // Section 7: Dietary & Food Information
    hasFoodAllergies: {
      type: String,
      enum: ["yes", "no"],
      default: null,
      required: false,
    },
    foodAllergies: {
      type: String,
      trim: true,
      default: "",
    },
    hasCeliacDisease: {
      type: String,
      enum: ["yes", "no"],
      default: "",
    },
    dietaryPreferences: {
      type: [String],
      default: [],
    },
    dietaryOther: {
      type: String,
      trim: true,
      default: "",
    },
    additionalFoodComments: {
      type: String,
      trim: true,
      default: "",
    },
    
    // Section 8: Insurance Information
    hasInsurance: {
      type: String,
      enum: ["yes", "no"],
      default: null,
      required: false,
    },
    insuranceProvider: {
      type: String,
      trim: true,
      default: "",
    },
    insurancePolicyNumber: {
      type: String,
      trim: true,
      default: "",
    },
    coversHelicopterEvacuation: {
      type: String,
      enum: ["yes", "no"],
      default: null,
      required: false,
    },
    coversHighRiskSnowSports: {
      type: String,
      enum: ["yes", "no"],
      default: null,
      required: false,
    },
    coversInternationalMedical: {
      type: String,
      enum: ["yes", "no"],
      default: null,
      required: false,
    },
    
    // Section 9: Operator Terms Acceptance
    agreesToAgentTerms: {
      type: Boolean,
      default: false,
    },
    agreesToFollowGuideInstructions: {
      type: Boolean,
      default: false,
    },
    agreesToAccurateMedicalInfo: {
      type: Boolean,
      default: false,
    },
    agreesToRefundPolicy: {
      type: Boolean,
      default: false,
    },
    agreesToDisclosurePolicy: {
      type: Boolean,
      default: false,
    },
    
    // Section 10: Final Confirmation
    confirmsInformationAccurate: {
      type: Boolean,
      default: false,
    },
    understandsFormRequired: {
      type: Boolean,
      default: false,
    },
    signature: {
      type: String,
      trim: true,
      default: "",
    },
    signatureDate: {
      type: Date,
      default: null,
    },
    
    // Legacy fields (keeping for backward compatibility)
    health: {
      type: String,
      trim: true,
      default: "",
    },
    allergies: {
      type: String,
      trim: true,
      default: "",
    },
    bookingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Booking",
      default: null,
    },
    subscribeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Subscribe",
      default: null,
    },
    type: {
      type: String,
      enum: ["trip", "deal", "subscription"],
      default: "trip",
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Registration", registrationSchema);
