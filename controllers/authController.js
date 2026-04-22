// authController.js
const User = require("../models/userModel");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const transporter = require("../config/email");

const registerUser = async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      email,
      phone,
      password,
      confirmPassword,
      location,
    } = req.body;

    // Validate required fields
    if (
      !firstName ||
      !email ||
      !phone ||
      !password ||
      !confirmPassword ||
      !location
    ) {
      return res.status(400).json({ message: "Required fields are missing" });
    }

    // Validate password match
    if (password !== confirmPassword) {
      return res.status(400).json({ message: "Passwords do not match" });
    }

    // Validate password length
    if (password.length < 4) {
      return res
        .status(400)
        .json({ message: "Password must be at least 4 characters" });
    }

    // Check if email already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "Email already registered" });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Build full name
    const fullName = lastName ? `${firstName} ${lastName}` : firstName;

    // Generate 6-digit verification code
    const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
    const verificationCodeExpires = Date.now() + 15 * 60 * 1000; // 15 minutes

    // Create user with verification fields
    const user = await User.create({
      name: fullName,
      email,
      phone,
      password: hashedPassword,
      location,
      isVerified: false,
      verificationCode,
      verificationCodeExpires,
    });

    // Send verification email with code
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: "Verify Your Email - Solo Heliski",
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 0; background-color: #f5f5f5; }
            .container { background: white; border-radius: 10px; overflow: hidden; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
            .header { width: 100%; display: block; }
            .header img { width: 100%; height: auto; min-height: 150px; object-fit: cover; display: block; }
            .content { padding: 30px; }
            .greeting { font-size: 18px; color: #333; margin-bottom: 20px; }
            .main-message { font-size: 16px; color: #555; line-height: 1.8; margin-bottom: 30px; }
            .code-box { background: #f9f9f9; border: 2px dashed #DC9125; border-radius: 8px; padding: 20px; text-align: center; margin: 30px 0; }
            .verification-code { font-size: 32px; font-weight: bold; color: #DC9125; letter-spacing: 8px; font-family: 'Courier New', monospace; }
            .button { background: #DC9125; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; display: inline-block; margin: 20px 0; }
            .button-container { text-align: center; margin: 30px 0; }
            .signature { margin-top: 30px; text-align: right; }
            .signature img { max-width: 350px; width: auto; height: auto; display: inline-block; }
            .footer { width: 100%; display: block; text-align: center; padding: 20px 0; }
            .footer a { color: inherit; text-decoration: none; }
            .warning { background: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; margin: 20px 0; }
          </style>
        </head>
        <body>
          <div class="container">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="border-collapse: collapse; margin: 0; padding: 0;">
              <tr>
                <td align="center" style="padding: 0; margin: 0;">
                  <img
                    src="https://res.cloudinary.com/dbzqkc8w1/image/upload/v1762444554/HeliSki_Mailing_Header_mkke0w.jpg"
                    alt="SoloHeliSki Header"
                    width="100%"
                    style="display: block; width: 100%; max-width: 600px; height: auto; border: 0; margin: 0; padding: 0;"
                  />
                </td>
              </tr>
            </table>
            <div class="content">
              <div class="greeting">
                <p><strong>Hello ${firstName},</strong></p>
              </div>
              <div class="main-message">
                <p>Thank you for registering with Solo Heliski. Please verify your email address using the verification code below:</p>
              </div>
              <div class="code-box">
                <p style="margin: 0 0 10px 0; color: #555; font-size: 14px;">Your verification code:</p>
                <div class="verification-code">${verificationCode}</div>
              </div>
              <div class="warning">
                <p><strong>⚠️ Important:</strong></p>
                <ul style="margin: 10px 0; padding-left: 20px;">
                  <li>This code will expire in 15 minutes</li>
                  <li>Enter this code on the verification page to complete your registration</li>
                  <li>If you didn't create an account with Solo Heliski, please ignore this email</li>
                </ul>
              </div>
              <div class="button-container">
                <a href="${process.env.FRONTEND_URL}/verify-email" class="button">Go to Verification Page</a>
              </div>
              <div class="signature">
                <img src="https://res.cloudinary.com/dbzqkc8w1/image/upload/v1762444554/HeliSki_Mailing_Firma_01_s7cwpi.jpg" alt="SoloHeliSki Signature" />
              </div>
            </div>
            <div class="footer">
              <div>Solo Heliski Team</div>
              <a href="https://www.soloheliski.com" target="_blank" rel="noopener noreferrer">
                www.soloheliski.com
              </a>
            </div>
          </div>
        </body>
        </html>
      `,
    };

    await transporter.sendMail(mailOptions);

    res.status(201).json({
      message:
        "Registration successful. Please check your email to verify your account.",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        isVerified: user.isVerified,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error: " + err.message });
  }
};

// Verify email endpoint
const verifyEmail = async (req, res) => {
  try {
    const { code, email } = req.body;

    console.log("Verification code received for email:", email);

    if (!code) {
      return res
        .status(400)
        .json({ message: "Verification code is required" });
    }

    if (!email) {
      return res
        .status(400)
        .json({ message: "Email is required" });
    }

    // Find user by email and verification code
    const user = await User.findOne({
      email: email.toLowerCase().trim(),
      verificationCode: code,
      verificationCodeExpires: { $gt: Date.now() },
    });

    console.log("User found:", user ? user.email : "No user found");

    if (!user) {
      // Check if user is already verified
      const alreadyVerifiedUser = await User.findOne({
        email: email.toLowerCase().trim(),
      });
      if (alreadyVerifiedUser && alreadyVerifiedUser.isVerified) {
        return res.status(400).json({
          message: "Email is already verified. Please log in to your account.",
        });
      }

      // Check if code exists but expired
      const userWithCode = await User.findOne({
        email: email.toLowerCase().trim(),
        verificationCode: code,
      });
      if (userWithCode) {
        return res.status(400).json({
          message: "Verification code has expired. Please request a new verification email.",
        });
      }

      return res.status(400).json({
        message:
          "Invalid verification code. Please check your email and try again.",
      });
    }

    // Update user as verified and clear verification code
    user.isVerified = true;
    user.verificationCode = undefined;
    user.verificationCodeExpires = undefined;

    await user.save();
    console.log("User verified successfully:", user.email);

    // Send confirmation email (but don't wait for it)
    try {
      const mailOptions = {
        from: `Solo HeliSki Verified Email <${
          process.env.EMAIL_USER || "noreply@solohéliski.com"
        }>`,
        to: user.email,
        subject: "Email Verified Successfully - Solo Heliski",
        html: `
          <!DOCTYPE html>
          <html>
          <head>
            <meta charset="utf-8">
            <style>
              body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 0; background-color: #f5f5f5; }
              .container { background: white; border-radius: 10px; overflow: hidden; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
              .header { width: 100%; display: block; }
              .header img { width: 100%; height: auto; min-height: 150px; object-fit: cover; display: block; }
              .content { padding: 30px; }
              .greeting { font-size: 18px; color: #333; margin-bottom: 20px; }
              .main-message { font-size: 16px; color: #555; line-height: 1.8; margin-bottom: 30px; }
              .button { background: #DC9125; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; display: inline-block; margin: 20px 0; }
              .button-container { text-align: center; margin: 30px 0; }
              .signature { margin-top: 30px; text-align: right; }
              .signature img { max-width: 350px; width: auto; height: auto; display: inline-block; }
              .footer { width: 100%; display: block; text-align: center; padding: 20px 0; }
            .footer a { color: inherit; text-decoration: none; }
            </style>
          </head>
          <body>
            <div class="container">
               <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="border-collapse: collapse; margin: 0; padding: 0;">
              <tr>
                <td align="center" style="padding: 0; margin: 0;">
                  <img
                    src="https://res.cloudinary.com/dbzqkc8w1/image/upload/v1762444554/HeliSki_Mailing_Header_mkke0w.jpg"
                    alt="SoloHeliSki Header"
                    width="100%"
                    style="display: block; width: 100%; max-width: 600px; height: auto; border: 0; margin: 0; padding: 0;"
                  />
                </td>
              </tr>
            </table>
              <div class="content">
                <div class="greeting">
                  <p><strong>Hello ${user.name},</strong></p>
                </div>
                <div class="main-message">
                  <p>Your email has been successfully verified. You can now log in to your Solo Heliski account and start your adventure!</p>
                </div>
                <div class="button-container">
                  <a href="${process.env.FRONTEND_URL}/login" class="button">Login to Your Account</a>
                </div>
                <p>If you have any questions, feel free to contact our support team.</p>
                <div class="signature">
                  <img src="https://res.cloudinary.com/dbzqkc8w1/image/upload/v1762444554/HeliSki_Mailing_Firma_01_s7cwpi.jpg" alt="SoloHeliSki Signature" />
                </div>
              </div>
              <div class="footer">
                <div>Solo Heliski Team</div>
                <a href="https://www.soloheliski.com" target="_blank" rel="noopener noreferrer">
                  www.soloheliski.com
                </a>
              </div>
            </div>
          </body>
          </html>
        `,
      };

      transporter.sendMail(mailOptions).catch((emailError) => {
        console.log("Confirmation email failed to send:", emailError.message);
      });
    } catch (emailError) {
      console.log("Error sending confirmation email:", emailError.message);
      // Don't fail the verification if email fails
    }

    // Generate JWT token for automatic login
    const authToken = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "1d",
    });

    res.json({
      message: "Email verified successfully. You can now log in.",
      token: authToken,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        isVerified: user.isVerified,
      },
    });
  } catch (err) {
    console.error("Verification error:", err);
    res.status(500).json({ message: "Server error during email verification" });
  }
};
// Resend verification email
const resendVerification = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: "Email is required" });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (user.isVerified) {
      return res.status(400).json({ message: "Email is already verified" });
    }

    // Generate new 6-digit verification code
    const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
    const verificationCodeExpires = Date.now() + 15 * 60 * 1000; // 15 minutes

    // Update user with new code
    user.verificationCode = verificationCode;
    user.verificationCodeExpires = verificationCodeExpires;
    await user.save();

    // Send verification email with code
    const mailOptions = {
      from: `Solo HeliSki Verify Email <${
        process.env.EMAIL_USER || "noreply@solohéliski.com"
      }>`,
      to: email,
      subject: "Verify Your Email - Solo Heliski",
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 0; background-color: #f5f5f5; }
            .container { background: white; border-radius: 10px; overflow: hidden; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
            .header { width: 100%; display: block; }
            .header img { width: 100%; height: auto; min-height: 150px; object-fit: cover; display: block; }
            .content { padding: 30px; }
            .greeting { font-size: 18px; color: #333; margin-bottom: 20px; }
            .main-message { font-size: 16px; color: #555; line-height: 1.8; margin-bottom: 30px; }
            .code-box { background: #f9f9f9; border: 2px dashed #DC9125; border-radius: 8px; padding: 20px; text-align: center; margin: 30px 0; }
            .verification-code { font-size: 32px; font-weight: bold; color: #DC9125; letter-spacing: 8px; font-family: 'Courier New', monospace; }
            .button { background: #DC9125; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; display: inline-block; margin: 20px 0; }
            .button-container { text-align: center; margin: 30px 0; }
            .signature { margin-top: 30px; text-align: right; }
            .signature img { max-width: 350px; width: auto; height: auto; display: inline-block; }
            .footer { width: 100%; display: block; text-align: center; padding: 20px 0; }
            .footer a { color: inherit; text-decoration: none; }
            .warning { background: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; margin: 20px 0; }
          </style>
        </head>
        <body>
          <div class="container">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="border-collapse: collapse; margin: 0; padding: 0;">
              <tr>
                <td align="center" style="padding: 0; margin: 0;">
                  <img
                    src="https://res.cloudinary.com/dbzqkc8w1/image/upload/v1762444554/HeliSki_Mailing_Header_mkke0w.jpg"
                    alt="SoloHeliSki Header"
                    width="100%"
                    style="display: block; width: 100%; max-width: 600px; height: auto; border: 0; margin: 0; padding: 0;"
                  />
                </td>
              </tr>
            </table>
            <div class="content">
              <div class="greeting">
                <p><strong>Hello ${user.name},</strong></p>
              </div>
              <div class="main-message">
                <p>Please verify your email address using the verification code below:</p>
              </div>
              <div class="code-box">
                <p style="margin: 0 0 10px 0; color: #555; font-size: 14px;">Your verification code:</p>
                <div class="verification-code">${verificationCode}</div>
              </div>
              <div class="warning">
                <p><strong>⚠️ Important:</strong></p>
                <ul style="margin: 10px 0; padding-left: 20px;">
                  <li>This code will expire in 15 minutes</li>
                  <li>Enter this code on the verification page to complete your registration</li>
                </ul>
              </div>
              <div class="button-container">
                <a href="${process.env.FRONTEND_URL}/verify-email" class="button">Go to Verification Page</a>
              </div>
              <div class="signature">
                <img src="https://res.cloudinary.com/dbzqkc8w1/image/upload/v1762444554/HeliSki_Mailing_Firma_01_s7cwpi.jpg" alt="SoloHeliSki Signature" />
              </div>
            </div>
            <div class="footer">
              <div>Solo Heliski Team</div>
              <a href="https://www.soloheliski.com" target="_blank" rel="noopener noreferrer">
                www.soloheliski.com
              </a>
            </div>
          </div>
        </body>
        </html>
      `,
    };

    await transporter.sendMail(mailOptions);

    res.json({ message: "Verification email sent successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error: " + err.message });
  }
};

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Email and password are required" });
    }

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "Invalid credentials" });

    // Check if email is verified
    if (!user.isVerified) {
      return res.status(400).json({
        message:
          "Please verify your email before logging in. Check your email for verification link.",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch)
      return res.status(400).json({ message: "Invalid credentials" });

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "1d",
    });

    res.json({ message: "Logged in successfully", token });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error: " + err.message });
  }
};

const getCurrentUser = async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return null;
    }

    const token = authHeader.split(" ")[1];

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      return res.status(401).json({ message: "Invalid or expired token" });
    }

    const user = await User.findById(decoded.id).select("-password");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({ user });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error: " + err.message });
  }
};

const changePassword = async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "No token provided" });
    }

    const token = authHeader.split(" ")[1];

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      return res.status(401).json({ message: "Invalid or expired token" });
    }

    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const { newPassword, confirmPassword } = req.body;

    if (!newPassword || !confirmPassword) {
      return res
        .status(400)
        .json({ message: "New password and confirm password are required" });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({ message: "Passwords do not match" });
    }

    // directly update password without checking old password
    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();

    res.json({ message: "Password changed successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error: " + err.message });
  }
};

// controllers/adminController.js
const getSupportAdmin = async (req, res) => {
  try {
    const admin = await User.findOne({ role: "admin" }).select(
      "_id firstName lastName email"
    );
    if (!admin) {
      return res.status(404).json({ message: "No admin found" });
    }
    res.json({ admin });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error: " + err.message });
  }
};

const getUserById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({ message: "User ID is required" });
    }

    const user = await User.findById(id).select("-password");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({ user });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error: " + err.message });
  }
};

const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password");
    res.json({ users });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error: " + err.message });
  }
};

const registerSubadmin = async (req, res) => {
  try {
    const { name, email, phone, password, location, permissions } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "Email already in use" });
    }

    if (phone && phone.trim() !== "") {
      const existingPhone = await User.findOne({ phone: phone.trim() });
      if (existingPhone) {
        return res.status(400).json({ message: "Phone number already in use" });
      }
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new User({
      name,
      email,
      phone: phone && phone.trim() !== "" ? phone.trim() : undefined,
      password: hashedPassword,
      location:
        location && location.trim() !== "" ? location.trim() : undefined,
      role: "subadmin",
      permissions: permissions || {},
      agreeToTerms: true,
      isVerified: true,
    });

    await newUser.save();

    const mailOptions = {
      from: `Solo HeliSki Admin <${
        process.env.EMAIL_USER || "noreply@solohéliski.com"
      }>`,
      to: email,
      subject: "Your Subadmin Account Details - Solo HeliSki",
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 0; background-color: #f5f5f5; }
            .container { background: white; border-radius: 10px; overflow: hidden; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
            .header img { width: 100%; height: auto; min-height: 150px; object-fit: cover; display: block; }
            .content { padding: 30px; }
            .greeting { font-size: 18px; color: #333; margin-bottom: 20px; }
            .main-message { font-size: 16px; color: #555; line-height: 1.8; margin-bottom: 20px; }
            .details-box { background: #f9f9f9; border-radius: 8px; padding: 20px; margin: 20px 0; border: 1px solid #eee; }
            .details-box p { margin: 5px 0; }
            .button { background: #DC9125; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; display: inline-block; margin: 20px 0; }
            .button-container { text-align: center; margin: 30px 0; }
            .signature { margin-top: 30px; text-align: right; }
            .signature img { max-width: 350px; display: inline-block; }
            .footer img { width: 100%; height: auto; display: block; }
          </style>
        </head>
        <body>
          <div class="container">
            <!-- ✅ Reliable responsive header image for email -->
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="border-collapse: collapse; margin: 0; padding: 0;">
              <tr>
                <td align="center" style="padding: 0; margin: 0;">
                  <img
                    src="https://res.cloudinary.com/dbzqkc8w1/image/upload/v1762444554/HeliSki_Mailing_Header_mkke0w.jpg"
                    alt="SoloHeliSki Header"
                    width="100%"
                    style="display: block; width: 100%; max-width: 600px; height: auto; border: 0; margin: 0; padding: 0;"
                  />
                </td>
              </tr>
            </table>
            <div class="content">
              <div class="greeting">
                <p><strong>Hello ${name},</strong></p>
              </div>
              <div class="main-message">
                <p>Welcome to Solo HeliSki! Your Subadmin account has been successfully created. Below are your login details:</p>
              </div>
              <div class="details-box">
                <p><strong>Email:</strong> ${email}</p>
                <p><strong>Password:</strong> ${password}</p>
              </div>
              <div class="main-message">
                <p>You can now log in and start managing your assigned permissions.</p>
              </div>
              <div class="button-container">
                <a href="https://soloheliski.com/login" class="button">Login to Dashboard</a>
              </div>
              <div class="signature">
                <img src="https://res.cloudinary.com/dbzqkc8w1/image/upload/v1762444554/HeliSki_Mailing_Firma_01_s7cwpi.jpg" alt="SoloHeliSki Signature" />
              </div>
            </div>
            <div class="footer">
              <div>Solo Heliski Team</div>
              <a href="https://www.soloheliski.com" target="_blank" rel="noopener noreferrer">
                www.soloheliski.com
              </a>
            </div>
          </div>
        </body>
        </html>
      `,
    };

    await transporter.sendMail(mailOptions);

    res.status(201).json({
      message: "Subadmin registered successfully and email sent",
      user: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        phone: newUser.phone,
        role: newUser.role,
        permissions: newUser.permissions,
        createdAt: newUser.createdAt,
      },
    });
  } catch (err) {
    console.error("Error in registerSubadmin:", err);
    res.status(500).json({ message: "Server error: " + err.message });
  }
};

const updateSubadmin = async (req, res) => {
  const { id } = req.params;

  try {
    const subadmin = await User.findById(id);
    if (!subadmin) {
      return res.status(404).json({ message: "Subadmin not found" });
    }

    const { name, email, phone, location, permissions } = req.body;

    // ✅ Check if email is being changed and if new email already exists
    if (email && email.trim() !== "" && email !== subadmin.email) {
      const existingUser = await User.findOne({ email: email.trim() });
      if (existingUser) {
        return res.status(400).json({ message: "Email already in use" });
      }
    }

    // ✅ Check if phone is being changed and if new phone already exists (only if phone is provided)
    if (phone !== undefined) {
      if (phone && phone.trim() !== "" && phone.trim() !== subadmin.phone) {
        const existingPhone = await User.findOne({ phone: phone.trim() });
        if (existingPhone) {
          return res
            .status(400)
            .json({ message: "Phone number already in use" });
        }
      }
    }

    // ✅ Update subadmin details
    subadmin.name = name || subadmin.name;
    if (email && email.trim() !== "") {
      subadmin.email = email.trim();
    }
    if (phone !== undefined) {
      subadmin.phone = phone && phone.trim() !== "" ? phone.trim() : undefined;
    }
    if (location !== undefined) {
      subadmin.location =
        location && location.trim() !== "" ? location.trim() : undefined;
    }
    subadmin.permissions = permissions || subadmin.permissions;

    await subadmin.save();

    res.json({
      message: "Subadmin updated successfully",
      user: {
        id: subadmin._id,
        name: subadmin.name,
        email: subadmin.email,
        phone: subadmin.phone,
        role: subadmin.role,
        permissions: subadmin.permissions,
        createdAt: subadmin.createdAt,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error: " + err.message });
  }
};

const deleteSubadmin = async (req, res) => {
  const { id } = req.params;

  try {
    const subadmin = await User.findByIdAndDelete(id); // ✅ delete directly

    if (!subadmin) {
      return res.status(404).json({ message: "Subadmin not found" });
    }

    res.json({ message: "Subadmin deleted successfully" });
  } catch (err) {
    console.error("Delete Subadmin Error:", err);
    res.status(500).json({ message: "Server error: " + err.message });
  }
};

// ✅ Forgot Password - Generate reset token
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: "Email is required" });
    }

    const user = await User.findOne({ email });

    if (!user) {
      // Don't reveal if user exists or not (security best practice)
      return res.status(200).json({
        message: "If that email exists, we've sent a password reset link.",
      });
    }

    // Generate reset token
    const resetToken = crypto.randomBytes(32).toString("hex");
    const resetTokenExpires = Date.now() + 60 * 60 * 1000; // 1 hour

    // Save reset token to user
    user.resetPasswordToken = resetToken;
    user.resetPasswordExpires = resetTokenExpires;
    await user.save();

    // Send reset email
    const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;

    const mailOptions = {
      from: `Solo HeliSki <${
        process.env.EMAIL_USER || "noreply@solohéliski.com"
      }>`,
      to: email,
      subject: "Reset Your Password - Solo HeliSki",
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 0; background-color: #f5f5f5; }
            .container { background: white; border-radius: 10px; overflow: hidden; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
            .header { width: 100%; display: block; }
            .header img { width: 100%; height: auto; min-height: 150px; object-fit: cover; display: block; }
            .content { padding: 30px; }
            .greeting { font-size: 18px; color: #333; margin-bottom: 20px; }
            .main-message { font-size: 16px; color: #555; line-height: 1.8; margin-bottom: 30px; }
            .button { background: #0a4076; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; display: inline-block; margin: 20px 0; }
            .button-container { text-align: center; margin: 30px 0; }
            .warning { background: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; margin: 20px 0; }
            .signature { margin-top: 30px; text-align: right; }
            .signature img { max-width: 350px; width: auto; height: auto; display: inline-block; }
            .footer { width: 100%; display: block; text-align: center; padding: 20px 0; }
            .footer a { color: inherit; text-decoration: none; }
          </style>
        </head>
        <body>
          <div class="container">
             <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="border-collapse: collapse; margin: 0; padding: 0;">
              <tr>
                <td align="center" style="padding: 0; margin: 0;">
                  <img
                    src="https://res.cloudinary.com/dbzqkc8w1/image/upload/v1762444554/HeliSki_Mailing_Header_mkke0w.jpg"
                    alt="SoloHeliSki Header"
                    width="100%"
                    style="display: block; width: 100%; max-width: 600px; height: auto; border: 0; margin: 0; padding: 0;"
                  />
                </td>
              </tr>
            </table>
            <div class="content">
              <div class="greeting">
                <p><strong>Hello ${user.name},</strong></p>
              </div>
              <div class="main-message">
                <p>We received a request to reset your password for your Solo HeliSki account.</p>
              </div>
              <div class="button-container">
                <a href="${resetUrl}" class="button">Reset Password</a>
              </div>
              <div class="warning">
                <p><strong>⚠️ Important:</strong></p>
                <ul>
                  <li>This link will expire in 1 hour</li>
                  <li>If you didn't request a password reset, please ignore this email</li>
                  <li>Your password will not change until you create a new one</li>
                </ul>
              </div>
              <p>Or copy and paste this link into your browser:</p>
              <p style="word-break: break-all; color: #0a4076;">${resetUrl}</p>
              <p>If you're having trouble clicking the button, copy the link above and paste it into your browser.</p>
              <div class="signature">
                <img src="https://res.cloudinary.com/dbzqkc8w1/image/upload/v1762444554/HeliSki_Mailing_Firma_01_s7cwpi.jpg" alt="SoloHeliSki Signature" />
              </div>
            </div>
            <div class="footer">
              <div>Solo Heliski Team</div>
              <a href="https://www.soloheliski.com" target="_blank" rel="noopener noreferrer">
                www.soloheliski.com
              </a>
            </div>
          </div>
        </body>
        </html>
      `,
    };

    await transporter.sendMail(mailOptions);

    console.log("✅ Password reset email sent to:", email);
    res.status(200).json({
      message: "If that email exists, we've sent a password reset link.",
    });
  } catch (err) {
    console.error("❌ Forgot password error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// ✅ Reset Password - Verify token and update password
const resetPassword = async (req, res) => {
  try {
    const { token, password, confirmPassword } = req.body;

    // Validate required fields
    if (!token || !password || !confirmPassword) {
      return res.status(400).json({
        message: "Token, password, and confirm password are required",
      });
    }

    // Validate password match
    if (password !== confirmPassword) {
      return res.status(400).json({ message: "Passwords do not match" });
    }

    // Validate password length
    if (password.length < 4) {
      return res
        .status(400)
        .json({ message: "Password must be at least 4 characters" });
    }

    // Find user by reset token
    const user = await User.findOne({
      resetPasswordToken: token,
      resetPasswordExpires: { $gt: Date.now() }, // Token not expired
    });

    if (!user) {
      return res.status(400).json({
        message: "Invalid or expired reset token",
      });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Update password and clear reset token
    user.password = hashedPassword;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    // Send confirmation email
    const mailOptions = {
      from: `Solo HeliSki <${
        process.env.EMAIL_USER || "noreply@solohéliski.com"
      }>`,
      to: user.email,
      subject: "Password Reset Successful - Solo HeliSki",
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 0; background-color: #f5f5f5; }
            .container { background: white; border-radius: 10px; overflow: hidden; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
            .header { width: 100%; display: block; }
            .header img { width: 100%; height: auto; min-height: 150px; object-fit: cover; display: block; }
            .content { padding: 30px; }
            .greeting { font-size: 18px; color: #333; margin-bottom: 20px; }
            .main-message { font-size: 16px; color: #555; line-height: 1.8; margin-bottom: 30px; }
            .success { background: #d1fae5; border-left: 4px solid #10b981; padding: 15px; margin: 20px 0; }
            .warning { background: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px; margin: 20px 0; }
            .signature { margin-top: 30px; text-align: right; }
            .signature img { max-width: 350px; width: auto; height: auto; display: inline-block; }
            .footer { width: 100%; display: block; text-align: center; padding: 20px 0; }
            .footer a { color: inherit; text-decoration: none; }
          </style>
        </head>
        <body>
          <div class="container">
             <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="border-collapse: collapse; margin: 0; padding: 0;">
              <tr>
                <td align="center" style="padding: 0; margin: 0;">
                  <img
                    src="https://res.cloudinary.com/dbzqkc8w1/image/upload/v1762444554/HeliSki_Mailing_Header_mkke0w.jpg"
                    alt="SoloHeliSki Header"
                    width="100%"
                    style="display: block; width: 100%; max-width: 600px; height: auto; border: 0; margin: 0; padding: 0;"
                  />
                </td>
              </tr>
            </table>
            <div class="content">
              <div class="greeting">
                <p><strong>Hello ${user.name},</strong></p>
              </div>
              <div class="main-message">
                <div class="success">
                  <p><strong>✓ Your password has been successfully reset!</strong></p>
                </div>
                <p>Your account password was changed on ${new Date().toLocaleString()}.</p>
                <div class="warning">
                  <p><strong>⚠️ Security Notice:</strong></p>
                  <p>If you didn't make this change, please contact us immediately.</p>
                  <p>We recommend using a strong, unique password for your account.</p>
                </div>
                <p>You can now log in to your account with your new password.</p>
              </div>
              <div class="signature">
                <img src="https://res.cloudinary.com/dbzqkc8w1/image/upload/v1762444554/HeliSki_Mailing_Firma_01_s7cwpi.jpg" alt="SoloHeliSki Signature" />
              </div>
            </div>
            <div class="footer">
              <div>Solo Heliski Team</div>
              <a href="https://www.soloheliski.com" target="_blank" rel="noopener noreferrer">
                www.soloheliski.com
              </a>
            </div>
          </div>
        </body>
        </html>
      `,
    };

    try {
      await transporter.sendMail(mailOptions);
      console.log("✅ Password reset confirmation email sent to:", user.email);
    } catch (emailErr) {
      console.warn(
        "⚠️ Failed to send password reset confirmation email:",
        emailErr
      );
      // Don't fail the request if email fails
    }

    res.status(200).json({
      message:
        "Password reset successful. You can now login with your new password.",
    });
  } catch (err) {
    console.error("❌ Reset password error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = {
  registerUser,
  loginUser,
  getCurrentUser,
  getAllUsers,
  registerSubadmin,
  changePassword,
  getUserById,
  getSupportAdmin,
  updateSubadmin,
  deleteSubadmin,
  verifyEmail,
  resendVerification,
  forgotPassword,
  resetPassword,
};
