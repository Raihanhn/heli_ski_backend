const passport = require("passport");
const GoogleStrategy = require("passport-google-oauth20").Strategy;
const jwt = require("jsonwebtoken");
const backend_url = process.env.BACKEND_URI;

passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: `${backend_url}/api/v1/auth/signup/google/callback`,
      passReqToCallback: true, // gives access to req inside callback
    },
    async (req, accessToken, refreshToken, profile, done) => {
      try {
        const email = profile.emails[0].value;
        const name = profile.displayName;
        const photoURL = profile.photos?.[0]?.value || null;

        // Here we skip DB check — just mock a user object
        const user = {
          id: profile.id,
          name,
          email,
          photoURL,
          provider: "google",
        };

        // Generate JWT token
        const token = jwt.sign(
          { userId: user.id, email: user.email },
          process.env.JWT_SECRET,
          { expiresIn: "7d" }
        );

        // Pass user and token to next middleware
        return done(null, { user, token });
      } catch (error) {
        console.error("GoogleStrategy Error:", error);
        return done(error, null);
      }
    }
  )
);

// Serialize & deserialize user (required by Passport)
passport.serializeUser((data, done) => {
  done(null, data);
});

passport.deserializeUser((obj, done) => {
  done(null, obj);
});

module.exports = passport;
