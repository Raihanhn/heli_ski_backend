const passport = require("passport");
const jwt = require("jsonwebtoken");
const User = require("../models/userModel"); // adjust the path if needed

exports.googleAuth = passport.authenticate("google", {
  scope: ["profile", "email"],
});

exports.googleAuthCallback = (req, res, next) => {
  passport.authenticate("google", { session: false }, async (err, data) => {
    if (err || !data) {
      const redirectUrl = new URL(`${process.env.FRONTEND_URL}/login`);
      redirectUrl.searchParams.set(
        "error",
        err?.message || "Authentication failed"
      );
      return res.redirect(302, redirectUrl.toString());
    }

    try {
      const { token: googleToken, user: googleUser } = data;

      let user = await User.findOne({ email: googleUser.email });

      if (!user) {
        user = new User({
          name: googleUser.name,
          email: googleUser.email,
          picture: googleUser.picture || "",
        });
        await user.save();
      }

      if (user.status === "Suspended") {
        const redirectUrl = new URL(`${process.env.FRONTEND_URL}/login`);
        redirectUrl.searchParams.set(
          "error",
          "Your account has been suspended. Contact support."
        );
        return res.redirect(302, redirectUrl.toString());
      }

      const jwtSecret = process.env.JWT_SECRET_KEY || process.env.JWT_SECRET;
      const appToken = jwt.sign(
        { userId: user._id, email: user.email },
        jwtSecret,
        { expiresIn: "7d" }
      );

      const redirectUrl = new URL(`${process.env.FRONTEND_URL}/login`);
      redirectUrl.searchParams.set("token", appToken);

      // ✅ Properly encode the user JSON before adding to URL
      redirectUrl.searchParams.set(
        "user",
        encodeURIComponent(
          JSON.stringify({
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            picture: user.picture,
          })
        )
      );

      return res.redirect(302, redirectUrl.toString());
    } catch (error) {
      console.error("GoogleAuthCallback Error:", error);
      const redirectUrl = new URL(`${process.env.FRONTEND_URL}/login`);
      redirectUrl.searchParams.set("error", error.message);
      return res.redirect(302, redirectUrl.toString());
    }
  })(req, res, next);
};

