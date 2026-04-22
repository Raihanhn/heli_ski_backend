const passport = require("passport");
const jwt = require("jsonwebtoken");
const User = require("../models/userModel"); 

exports.facebookAuth = (req, res, next) => {
  passport.authenticate("facebook", { scope: ["email"] })(req, res, next);
};

exports.facebookAuthCallback = (req, res, next) => {
  passport.authenticate("facebook", { session: false }, async (err, data) => {
    if (err || !data) {
      console.error("Facebook Auth Error:", err);
      const redirectUrl = new URL(process.env.FRONTEND_URL + "/login");
      redirectUrl.searchParams.set("error", "Facebook authentication failed");
      return res.redirect(302, redirectUrl.toString());
    }

    try {
      const { user: fbUser } = data;

      // ✅ Check if user exists in MongoDB
      let user = await User.findOne({ email: fbUser.email });

      if (!user) {
        // ➕ Create new user if not found
        user = new User({
          name: fbUser.name,
          email: fbUser.email,
          location: "",
        });
        await user.save();
      }

      // 🚫 Optional: If you add a "status" field in your User model
      if (user.status === "Suspended") {
        const redirectUrl = new URL(process.env.FRONTEND_URL + "/login");
        redirectUrl.searchParams.set(
          "error",
          "Your account has been suspended. Please contact support."
        );
        return res.redirect(302, redirectUrl.toString());
      }

      // 🔐 Generate a JWT token
      const jwtSecret = process.env.JWT_SECRET_KEY || process.env.JWT_SECRET;
      if (!jwtSecret) {
        throw new Error("Missing JWT secret key in environment variables.");
      }

      const appToken = jwt.sign(
        { userId: user._id, email: user.email },
        jwtSecret,
        { expiresIn: "7d" }
      );

      // ✅ Redirect to frontend with token and user data
      const redirectUrl = new URL(process.env.FRONTEND_URL + "/login-success");
      redirectUrl.searchParams.set("token", appToken);
      redirectUrl.searchParams.set(
        "user",
        encodeURIComponent(
          JSON.stringify({
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
          })
        )
      );

      return res.redirect(302, redirectUrl.toString());
    } catch (error) {
      console.error("FacebookAuthCallback Error:", error);
      const redirectUrl = new URL(process.env.FRONTEND_URL + "/login");
      redirectUrl.searchParams.set("error", error.message);
      return res.redirect(302, redirectUrl.toString());
    }
  })(req, res, next);
};
