const passport = require("passport");
const FacebookStrategy = require("passport-facebook").Strategy;
const jwt = require("jsonwebtoken");
require("dotenv").config();
const backend_url = process.env.BACKEND_URI;

passport.use(
  new FacebookStrategy(
    {
      clientID: process.env.FACEBOOK_APP_ID,
      clientSecret: process.env.FACEBOOK_APP_SECRET,
      callbackURL:
        process.env.FACEBOOK_CALLBACK_URL ||
        `${backend_url}/api/v1/auth/signup/facebook/callback`,
      profileFields: ["id", "emails", "name", "picture"],
      passReqToCallback: true,
    },
    async (req, accessToken, refreshToken, profile, done) => {
      try {
        const email = profile.emails?.[0]?.value;
        const name = `${profile.name?.givenName || ""} ${
          profile.name?.familyName || ""
        }`.trim();
        const picture =
          profile.photos?.[0]?.value ||
          profile._json?.picture?.data?.url ||
          null;

        if (!email) {
          throw new Error("No email address provided by Facebook.");
        }

        const user = {
          id: profile.id,
          name,
          email,
        };

        // Generate JWT token
        const jwtSecret = process.env.JWT_SECRET_KEY || process.env.JWT_SECRET;
        if (!jwtSecret) throw new Error("JWT secret key is missing.");

        const token = jwt.sign(
          { userId: user._id, email: user.email },
          jwtSecret,
          { expiresIn: "7d" }
        );

        // Pass user and token to next middleware
        return done(null, { user, token });
      } catch (error) {
        console.error("FacebookStrategy Error:", error);
        return done(error, null);
      }
    }
  )
);

// Passport session handling
passport.serializeUser((data, done) => done(null, data));
passport.deserializeUser((obj, done) => done(null, obj));

module.exports = passport;
