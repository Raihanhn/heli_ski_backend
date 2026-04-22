const CookieConsent = require('../models/cookieConsentModel');

/**
 * Save or update cookie consent
 */
const saveCookieConsent = async (req, res) => {
    try {
        const { essential, analytics, marketing, email } = req.body;
        const userId = req.user?.id || null;

        // Get client IP and user agent for compliance
        const ipAddress = req.ip || req.connection.remoteAddress || req.headers['x-forwarded-for'] || 'unknown';
        const userAgent = req.headers['user-agent'] || null;

        // Validate required fields
        if (typeof analytics !== 'boolean' || typeof marketing !== 'boolean') {
            return res.status(400).json({
                success: false,
                message: 'Invalid consent data',
            });
        }

        // Build query to find existing consent
        const query = {};
        if (userId) {
            query.user = userId;
        } else if (email) {
            query.email = email.toLowerCase().trim();
            query.user = null; // Only match by email if no user ID
        } else {
            // If no user ID or email, use IP address as fallback (less ideal)
            query.ipAddress = ipAddress;
            query.user = null;
            query.email = null;
        }

        // Create or update consent
        const consentData = {
            essential: true, // Always true
            analytics: analytics || false,
            marketing: marketing || false,
            ipAddress,
            userAgent,
            consentVersion: '1.0',
            lastUpdated: new Date(),
            consentGiven: true, // If this endpoint is called, consent is given
        };

        if (userId) {
            consentData.user = userId;
        }
        if (email) {
            consentData.email = email.toLowerCase().trim();
        }

        const consent = await CookieConsent.findOneAndUpdate(
            query,
            consentData,
            {
                new: true,
                upsert: true,
                setDefaultsOnInsert: true,
            }
        );

        res.json({
            success: true,
            message: 'Cookie consent saved successfully',
            data: {
                essential: consent.essential,
                analytics: consent.analytics,
                marketing: consent.marketing,
                lastUpdated: consent.lastUpdated,
            },
        });
    } catch (err) {
        console.error('❌ Save cookie consent error:', err);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: err.message,
        });
    }
};

/**
 * Get cookie consent for current user
 */
const getCookieConsent = async (req, res) => {
    try {
        const userId = req.user?.id || null;
        const { email } = req.query;

        // Build query
        const query = {};
        if (userId) {
            query.user = userId;
        } else if (email) {
            query.email = email.toLowerCase().trim();
            query.user = null;
        } else {
            // If no user ID or email provided, return null
            return res.json({
                success: true,
                data: null,
                message: 'No consent found',
            });
        }

        const consent = await CookieConsent.findOne(query).sort({ createdAt: -1 });

        if (!consent) {
            return res.json({
                success: true,
                data: null,
                message: 'No consent found',
            });
        }

        res.json({
            success: true,
            data: {
                essential: consent.essential,
                analytics: consent.analytics,
                marketing: consent.marketing,
                lastUpdated: consent.lastUpdated,
            },
        });
    } catch (err) {
        console.error('❌ Get cookie consent error:', err);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: err.message,
        });
    }
};

/**
 * Reject all non-essential cookies (save with analytics and marketing as false)
 */
const rejectNonEssential = async (req, res) => {
    try {
        const userId = req.user?.id || null;
        const { email } = req.body;

        const ipAddress = req.ip || req.connection.remoteAddress || req.headers['x-forwarded-for'] || 'unknown';
        const userAgent = req.headers['user-agent'] || null;

        const query = {};
        if (userId) {
            query.user = userId;
        } else if (email) {
            query.email = email.toLowerCase().trim();
            query.user = null;
        } else {
            query.ipAddress = ipAddress;
            query.user = null;
            query.email = null;
        }

        const consentData = {
            essential: true,
            analytics: false,
            marketing: false,
            ipAddress,
            userAgent,
            consentVersion: '1.0',
            lastUpdated: new Date(),
            consentGiven: false, // Rejected non-essential
        };

        if (userId) {
            consentData.user = userId;
        }
        if (email) {
            consentData.email = email.toLowerCase().trim();
        }

        const consent = await CookieConsent.findOneAndUpdate(
            query,
            consentData,
            {
                new: true,
                upsert: true,
                setDefaultsOnInsert: true,
            }
        );

        res.json({
            success: true,
            message: 'Non-essential cookies rejected',
            data: {
                essential: consent.essential,
                analytics: consent.analytics,
                marketing: consent.marketing,
                lastUpdated: consent.lastUpdated,
            },
        });
    } catch (err) {
        console.error('❌ Reject non-essential cookies error:', err);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: err.message,
        });
    }
};

/**
 * Get consent statistics (admin only - optional)
 */
const getConsentStats = async (req, res) => {
    try {
        // You can add admin check here if needed
        // if (req.user?.role !== 'admin') {
        //     return res.status(403).json({ success: false, message: 'Unauthorized' });
        // }

        const totalConsents = await CookieConsent.countDocuments();
        const analyticsEnabled = await CookieConsent.countDocuments({ analytics: true });
        const marketingEnabled = await CookieConsent.countDocuments({ marketing: true });
        const bothEnabled = await CookieConsent.countDocuments({ analytics: true, marketing: true });
        const bothDisabled = await CookieConsent.countDocuments({ analytics: false, marketing: false });

        res.json({
            success: true,
            data: {
                total: totalConsents,
                analyticsEnabled,
                marketingEnabled,
                bothEnabled,
                bothDisabled,
                analyticsOnly: analyticsEnabled - bothEnabled,
                marketingOnly: marketingEnabled - bothEnabled,
            },
        });
    } catch (err) {
        console.error('❌ Get consent stats error:', err);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: err.message,
        });
    }
};

module.exports = {
    saveCookieConsent,
    getCookieConsent,
    rejectNonEssential,
    getConsentStats,
};

