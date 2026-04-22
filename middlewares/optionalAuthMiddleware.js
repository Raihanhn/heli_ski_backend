const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET;

/**
 * Optional authentication middleware
 * If token is provided and valid, adds user to req.user
 * If no token or invalid token, req.user remains undefined
 * This allows routes to work for both logged-in and guest users
 */
const optionalAuthMiddleware = (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1];

    // If no token, just continue (guest user)
    if (!token) {
        return next();
    }

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = decoded; // Add user info to request
        next();
    } catch (err) {
        // Token invalid, but continue as guest user
        req.user = undefined;
        next();
    }
};

module.exports = optionalAuthMiddleware;

