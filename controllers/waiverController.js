const Waiver = require("../models/waiverModel");
const Registration = require("../models/registrationModel");
const User = require("../models/userModel");
const transporter = require("../config/email");

// ✅ Helper function to get first name
const getFirstName = (userData) => {
  if (userData?.name) {
    const nameParts = userData.name.trim().split(/\s+/);
    return nameParts[0] || "";
  }
  if (userData?.firstName) {
    return userData.firstName;
  }
  return "";
};

// ✅ Email template function for waiver agreement confirmation (customer)
const generateWaiverConfirmationEmail = (waiverData, userData) => {
  const firstName = getFirstName(userData);

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body {
          font-family: 'Arial', sans-serif;
          line-height: 1.6;
          color: #333;
          max-width: 600px;
          margin: 0 auto;
          padding: 0;
          background-color: #f5f5f5;
        }
        .container {
          background: white;
          border-radius: 10px;
          overflow: hidden;
          box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }
        .header {
          width: 100%;
          display: block;
        }
        .header img {
          width: 100%;
          height: auto;
          min-height: 150px;
          object-fit: cover;
          display: block;
        }
        .content {
          padding: 30px;
        }
        .greeting {
          font-size: 18px;
          color: #333;
          margin-bottom: 20px;
        }
        .main-message {
          font-size: 16px;
          color: #555;
          line-height: 1.8;
          margin-bottom: 30px;
        }
        .details-box {
          background: #f9fafb;
          border-left: 4px solid #DC9125;
          padding: 20px;
          margin: 20px 0;
          border-radius: 5px;
        }
        .details-box p {
          margin: 8px 0;
          color: #333;
        }
        .signature {
          margin-top: 30px;
          text-align: right;
        }
        .signature img {
          max-width: 350px;
          width: auto;
          height: auto;
          display: inline-block;
        }
        .footer {
          width: 100%;
          display: block;
          text-align: center;
          padding: 20px 0;
        }

        .footer a {
          color: inherit;
          text-decoration: none;
        }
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
            Hi ${firstName || "there"},
          </div>

          <div class="main-message">
            <p>
              Thank you for agreeing to our Waiver Agreement. We've received and recorded your acceptance of the terms and conditions for your heli skiing adventure.
            </p>
            <p>
              Your waiver agreement has been successfully submitted on ${new Date(waiverData.createdAt).toLocaleDateString()} at ${new Date(waiverData.createdAt).toLocaleTimeString()}.
            </p>
          </div>

          <div class="details-box">
            <p><strong>Waiver Agreement ID:</strong> ${waiverData._id}</p>
            <p><strong>Status:</strong> Accepted</p>
            <p><strong>Date:</strong> ${new Date(waiverData.createdAt).toLocaleDateString()}</p>
            <p><strong>Time:</strong> ${new Date(waiverData.createdAt).toLocaleTimeString()}</p>
          </div>

          <p style="font-size: 16px; color: #555; line-height: 1.8; margin: 30px 0;">
            This waiver agreement is now part of your booking records. Please keep this email for your records. If you have any questions or concerns, please don't hesitate to contact us.
          </p>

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
  `;
};

// ✅ Email template function for ADMIN notification
const generateAdminWaiverEmail = (waiverData, userData, registrationData) => {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body {
          font-family: 'Arial', sans-serif;
          line-height: 1.6;
          color: #333;
          max-width: 700px;
          margin: 0 auto;
          padding: 20px;
        }
        .header {
          background: #D9D9D9;
          color: white;
          padding: 30px;
          text-align: center;
          border-radius: 10px 10px 0 0;
        }
        .logo-container {
          margin-bottom: 20px;
        }
        .slogan {
          font-size: 14px;
          color: rgba(255, 255, 255, 0.9);
          margin-top: 10px;
          font-style: italic;
        }
        .content {
          background: #f9f9f9;
          padding: 30px;
          border-radius: 0 0 10px 10px;
          border: 1px solid #e0e0e0;
        }
        .section {
          margin-bottom: 25px;
          padding: 20px;
          background: white;
          border-radius: 8px;
          border-left: 4px solid #DC9125;
        }
        .label {
          font-weight: bold;
          color: #232422;
          display: inline-block;
          min-width: 180px;
        }
        .footer {
          text-align: center;
          margin-top: 30px;
          padding: 20px;
          color: #666;
          font-size: 14px;
        }
        .highlight {
          background-color: #DC9125/20;
          padding: 15px;
          border-radius: 5px;
          border-left: 4px solid #DC9125;
          margin-bottom: 20px;
        }
      </style>
    </head>
    <body>
      <div class="header">
        <div class="logo-container">
          <img src="https://res.cloudinary.com/dbzqkc8w1/image/upload/v1762009859/logo_k5gcym.png" alt="SoloHeliSki Logo" style="max-width: 200px; height: auto; margin-bottom: 20px;">
          <p class="slogan">The world's largest platform matching solos into exclusive groups for more heli runs.</p>
        </div>
        <h1>📋 New Waiver Agreement Signed</h1>
        <p>Solo HeliSki - Waiver Agreement Confirmation</p>
      </div>
      
      <div class="content">
        <div class="highlight">
          <strong>New waiver agreement signed on ${new Date(waiverData.createdAt).toLocaleDateString()} at ${new Date(waiverData.createdAt).toLocaleTimeString()}</strong>
          <br>
          <span>Waiver ID: ${waiverData._id}</span>
        </div>

        <div class="section">
          <h2>👤 User Information</h2>
          <p><span class="label">First Name:</span> ${waiverData.firstName || "Not provided"}</p>
          <p><span class="label">Last Name:</span> ${waiverData.lastName || "Not provided"}</p>
          <p><span class="label">Email:</span> <a href="mailto:${waiverData.email || "#"}">${waiverData.email || "Not provided"}</a></p>
          <p><span class="label">Phone:</span> <a href="tel:${waiverData.phone || ""}">${waiverData.phone || "Not provided"}</a></p>
          <p><span class="label">User ID:</span> ${waiverData.userId || "Guest (No User ID)"}</p>
          <p><span class="label">IP Address:</span> ${waiverData.ipAddress || "Not recorded"}</p>
        </div>

        <div class="section">
          <h2>✅ Waiver Agreement Details</h2>
          <p><span class="label">Agreed:</span> ${waiverData.agreed ? "Yes" : "No"}</p>
          <p><span class="label">Registration ID:</span> ${waiverData.registrationId}</p>
          <p><span class="label">Date Signed:</span> ${new Date(waiverData.createdAt).toLocaleDateString()}</p>
          <p><span class="label">Time Signed:</span> ${new Date(waiverData.createdAt).toLocaleTimeString()}</p>
        </div>

        ${waiverData.bookingId ? `
        <div class="section">
          <h2>🎫 Associated Booking</h2>
          <p><span class="label">Booking ID:</span> ${waiverData.bookingId}</p>
        </div>
        ` : ""}


        ${registrationData ? `
        <div class="section">
          <h2>📋 Registration Information</h2>
          <p><span class="label">Weight:</span> ${registrationData.weight} kg</p>
          <p><span class="label">Height:</span> ${registrationData.height} cm</p>
        </div>
        ` : ""}

        <div style="text-align: center; margin-top: 30px;">
          ${userData?.email ? `
          <a href="mailto:${userData.email}" 
             style="background: #DC9125; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block; margin: 5px;">
            📧 Contact User
          </a>
          ` : ""}
          <a href="${process.env.ADMIN_URL || "#"}/waivers" 
             style="background: #232422; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block; margin: 5px;">
            📊 View in Admin
          </a>
        </div>
      </div>

      <div class="footer">
        <p>This email was automatically generated from the Solo HeliSki Waiver Agreement System.</p>
        <p>© ${new Date().getFullYear()} Solo HeliSki. All rights reserved.</p>
      </div>
    </body>
    </html>
  `;
};

const sendCustomerWaiverConfirmation = async (waiverData, userData) => {
  try {
    if (!userData?.email) {
      console.warn("⚠️ No customer email found, skipping waiver confirmation email");
      return { success: false, error: "No customer email found" };
    }

    const mailOptions = {
      from: `Solo HeliSki <${process.env.EMAIL_USER || "noreply@solohéliski.com"}>`,
      to: userData.email,
      subject: `Waiver Agreement Confirmed - SoloHeliSki`,
      html: generateWaiverConfirmationEmail(waiverData, userData),
    };

    const result = await transporter.sendMail(mailOptions);
    console.log("✅ Customer waiver confirmation email sent successfully");
    return { success: true, messageId: result.messageId };
  } catch (error) {
    console.error("❌ Failed to send customer waiver confirmation email:", error);
    return { success: false, error: error.message };
  }
};

const sendAdminWaiverNotification = async (waiverData, userData, registrationData) => {
  try {
    const mailOptions = {
      from: `Solo HeliSki Waiver Agreement <${process.env.EMAIL_USER || "noreply@solohéliski.com"}>`,
      to: process.env.BOOKING_EMAIL || "admin@solohéliski.com",
      subject: `📋 New Waiver Agreement Signed - ${userData?.name || waiverData.firstName + " " + waiverData.lastName || "User"}`,
      html: generateAdminWaiverEmail(waiverData, userData, registrationData),
    };

    const result = await transporter.sendMail(mailOptions);
    console.log("✅ Admin waiver notification email sent successfully");
    return { success: true, messageId: result.messageId };
  } catch (error) {
    console.error("❌ Failed to send admin waiver notification email:", error);
    return { success: false, error: error.message };
  }
};

const submitWaiverAgreement = async (req, res) => {
  try {
    const {
      registrationId,
      userId,
      firstName,
      lastName,
      email,
      phone,
      agreed,
      signature,
      signatureDate,
      bookingId,
    } = req.body;

    // Validation
    if (!registrationId) {
      return res.status(400).json({
        success: false,
        message: "Registration ID is required",
      });
    }

    if (!agreed) {
      return res.status(400).json({
        success: false,
        message: "You must agree to the waiver agreement to proceed",
      });
    }

    if (!firstName || !lastName || !email) {
      return res.status(400).json({
        success: false,
        message: "First name, last name, and email are required",
      });
    }

    if (!signature || !signature.trim()) {
      return res.status(400).json({
        success: false,
        message: "Signature (Print Name) is required",
      });
    }

    if (!signatureDate) {
      return res.status(400).json({
        success: false,
        message: "Signature date is required",
      });
    }

    // Check if registration exists
    const registration = await Registration.findById(registrationId);
    if (!registration) {
      return res.status(404).json({
        success: false,
        message: "Registration not found",
      });
    }

    // Get user data
    let user = null;
    let userData = {};

    if (userId) {
      user = await User.findById(userId);
      if (user) {
        const nameParts = (user.name || "").trim().split(/\s+/);
        userData = {
          name: user.name || "",
          firstName: nameParts[0] || firstName,
          lastName: nameParts.slice(1).join(" ") || lastName,
          email: user.email || email,
          phone: user.phone || phone,
        };
      }
    }

    if (!userData.email) {
      userData = {
        name: `${firstName} ${lastName}`.trim(),
        firstName: firstName,
        lastName: lastName,
        email: email,
        phone: phone || "",
      };
    }

    // Get IP address
    const ipAddress =
      req.ip ||
      req.connection.remoteAddress ||
      req.socket.remoteAddress ||
      (req.connection.socket ? req.connection.socket.remoteAddress : null) ||
      req.headers["x-forwarded-for"]?.split(",")[0]?.trim() ||
      req.headers["x-real-ip"] ||
      "Unknown";

    // Check if waiver already exists for this registration
    const existingWaiver = await Waiver.findOne({ registrationId });

    let waiver;

    if (existingWaiver) {
      // Update existing waiver
      existingWaiver.firstName = firstName;
      existingWaiver.lastName = lastName;
      existingWaiver.email = email;
      existingWaiver.phone = phone || existingWaiver.phone;
      existingWaiver.agreed = agreed;
      existingWaiver.signature = signature.trim();
      existingWaiver.signatureDate = signatureDate ? new Date(signatureDate) : null;
      existingWaiver.ipAddress = ipAddress;
      if (userId) {
        existingWaiver.userId = userId;
      }
      if (bookingId) {
        existingWaiver.bookingId = bookingId;
      }
      waiver = await existingWaiver.save();
      console.log("✅ Waiver updated:", waiver._id);
    } else {
      // Create new waiver
      waiver = await Waiver.create({
        userId: userId || null,
        registrationId: registrationId,
        firstName: firstName,
        lastName: lastName,
        email: email,
        phone: phone || "",
        agreed: agreed,
        signature: signature.trim(),
        signatureDate: signatureDate ? new Date(signatureDate) : null,
        ipAddress: ipAddress,
        bookingId: bookingId || null,
      });
      console.log("✅ New waiver created:", waiver._id);
    }

    // Send admin notification email
    sendAdminWaiverNotification(waiver.toObject(), userData, registration.toObject()).then(
      (emailResult) => {
        if (emailResult.success) {
          console.log("📧 Admin waiver notification email sent successfully");
        } else {
          console.warn("⚠️ Admin waiver notification email failed:", emailResult.error);
        }
      }
    );

    // Send customer confirmation email
    if (userData.email) {
      sendCustomerWaiverConfirmation(waiver.toObject(), userData).then((emailResult) => {
        if (emailResult.success) {
          console.log("📧 Customer waiver confirmation email sent successfully");
        } else {
          console.warn("⚠️ Customer waiver confirmation email failed:", emailResult.error);
        }
      });
    } else {
      console.warn("⚠️ No email found, skipping customer waiver confirmation email");
    }

    res.status(201).json({
      success: true,
      message: "Waiver agreement submitted successfully!",
      data: {
        waiverId: waiver._id,
        registrationId: waiver.registrationId,
        agreed: waiver.agreed,
      },
    });
  } catch (error) {
    console.error("❌ Waiver agreement submission error:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Failed to submit waiver agreement",
    });
  }
};

const getWaiverByRegistrationId = async (req, res) => {
  try {
    const { registrationId } = req.params;

    if (!registrationId) {
      return res.status(400).json({
        success: false,
        message: "Registration ID is required",
      });
    }

    const waiver = await Waiver.findOne({ registrationId })
      .populate("userId", "name email")
      .populate("registrationId")
      .populate("bookingId");

    if (!waiver) {
      return res.status(404).json({
        success: false,
        message: "Waiver not found",
      });
    }

    res.status(200).json({
      success: true,
      data: waiver,
    });
  } catch (error) {
    console.error("❌ Get waiver by registration ID error:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Failed to get waiver",
    });
  }
};

const getAllWaivers = async (req, res) => {
  try {
    const waivers = await Waiver.find()
      .populate("userId", "name email")
      .populate("registrationId")
      .populate("bookingId")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: waivers.length,
      data: waivers,
    });
  } catch (error) {
    console.error("❌ Get all waivers error:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Failed to get waivers",
    });
  }
};

module.exports = {
  submitWaiverAgreement,
  getWaiverByRegistrationId,
  getAllWaivers,
};

