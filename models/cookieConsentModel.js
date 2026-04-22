const mongoose = require('mongoose');

const cookieConsentSchema = new mongoose.Schema(
    {
        // User ID (if logged in)
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            default: null,
        },
        // Email (for guest users or to match with user later)
        email: {
            type: String,
            lowercase: true,
            trim: true,
            default: null,
        },
        // Consent preferences
        essential: {
            type: Boolean,
            default: true, // Always true
            required: true,
        },
        analytics: {
            type: Boolean,
            default: false,
            required: true,
        },
        marketing: {
            type: Boolean,
            default: false,
            required: true,
        },
        // Compliance metadata
        ipAddress: {
            type: String,
            required: true,
        },
        userAgent: {
            type: String,
            default: null,
        },
        // Consent version (for policy updates)
        consentVersion: {
            type: String,
            default: '1.0',
        },
        // Last updated timestamp
        lastUpdated: {
            type: Date,
            default: Date.now,
        },
        // Whether consent was given or rejected
        consentGiven: {
            type: Boolean,
            required: true,
        },
    },
    {
        timestamps: true,
    }
);



module.exports = mongoose.model('CookieConsent', cookieConsentSchema);

