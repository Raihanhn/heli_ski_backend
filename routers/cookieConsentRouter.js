const express = require('express');
const router = express.Router();
const {
    saveCookieConsent,
    getCookieConsent,
    rejectNonEssential,
    getConsentStats,
} = require('../controllers/cookieConsentController');
const optionalAuthMiddleware = require('../middlewares/optionalAuthMiddleware');
const { adminMiddleware } = require('../middlewares/authMiddleware');

/**
 * Public routes (optional auth - works for both logged-in and guest users)
 */

// Save cookie consent (works for both logged-in and guest users)
router.post('/save', optionalAuthMiddleware, saveCookieConsent);

// Get cookie consent (works for both logged-in and guest users)
router.get('/get', optionalAuthMiddleware, getCookieConsent);

// Reject non-essential cookies
router.post('/reject', optionalAuthMiddleware, rejectNonEssential);

// Optional: Get consent statistics (admin only)
router.get('/stats', optionalAuthMiddleware, adminMiddleware, getConsentStats);

module.exports = router;

