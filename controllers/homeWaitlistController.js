const HomeWaitlist = require("../models/homeWaitlistModel");
const User = require("../models/userModel");
const verifyRecaptcha = require("../utils/verifyRecaptcha");
const transporter = require("../config/email");

// ✅ Email template function for home waitlist notifications
const generateHomeWaitlistEmail = (waitlistData) => {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body {
          font-family: 'MyCustomFont', 'Eurostile', 'Arial', sans-serif;
          line-height: 1.6;
          color: #333;
          max-width: 600px;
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
        .logo-container img {
          max-width: 200px;
          height: auto;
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
          border-left: 4px solid #7c3aed;
        }
        .label {
          font-weight: bold;
          color: #7c3aed;
          display: inline-block;
          min-width: 150px;
        }
        .footer {
          text-align: center;
          margin-top: 30px;
          padding: 20px;
          color: #666;
          font-size: 14px;
        }
        .highlight {
          background-color: #f3e8ff;
          padding: 15px;
          border-radius: 5px;
          border-left: 4px solid #7c3aed;
          margin-bottom: 20px;
        }
        .badge {
          display: inline-block;
          background: #7c3aed;
          color: white;
          padding: 4px 12px;
          border-radius: 20px;
          font-size: 0.8em;
          margin-left: 10px;
        }
        .grid-2 {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 15px;
        }
      </style>
    </head>
    <body>
      <div class="header">
        <div class="logo-container">
          <img src="https://res.cloudinary.com/dbzqkc8w1/image/upload/v1762009859/logo_k5gcym.png" alt="SoloHeliSki Logo" style="max-width: 200px; height: auto; margin-bottom: 20px;">
          <p class="slogan">The world's largest platform matching solos into exclusive groups for more heli runs.</p>
        </div>
        <h1>📝 New Homepage Waitlist Signup</h1>
        <p>Solo HeliSki - General Interest Notification</p>
      </div>
      
      <div class="content">
        <div class="highlight">
          <strong>New homepage waitlist signup received on ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}</strong>
          <br>
          <span>Waitlist ID: ${waitlistData._id}</span>
        </div>

        <div class="section">
          <h2>👤 Contact Information</h2>
          <div class="grid-2">
            <div>
              <p><span class="label">First Name:</span> ${
                waitlistData.firstName
              }</p>
              <p><span class="label">Last Name:</span> ${
                waitlistData.lastName || "Not provided"
              }</p>
              <p><span class="label">Email:</span> <a href="mailto:${
                waitlistData.email
              }">${waitlistData.email}</a></p>
            </div>
            <div>
              <p><span class="label">Phone:</span> <a href="tel:${
                waitlistData.phone || "Not provided"
              }">${waitlistData.phone || "Not provided"}</a></p>
              <p><span class="label">Country:</span> ${
                waitlistData.country || "Not provided"
              }</p>
              <p><span class="label">Source:</span> Homepage Waitlist</p>
            </div>
          </div>
        </div>

        ${
          waitlistData.interests && waitlistData.interests.length > 0
            ? `
        <div class="section">
          <h2>🎯 Interests & Preferences</h2>
          <p><span class="label">Interested In:</span></p>
          <div style="margin-top: 10px;">
            ${waitlistData.interests
              .map(
                (interest) => `
              <span class="badge">${interest}</span>
            `
              )
              .join("")}
          </div>
        </div>
        `
            : ""
        }

        ${
          waitlistData.skillLevel
            ? `
        <div class="section">
          <h2>⛷️ Skiing Information</h2>
          <p><span class="label">Skill Level:</span> ${
            waitlistData.skillLevel
          }</p>
          ${
            waitlistData.previousExperience
              ? `
            <p><span class="label">Previous Experience:</span> ${waitlistData.previousExperience}</p>
          `
              : ""
          }
          ${
            waitlistData.groupSize
              ? `
            <p><span class="label">Group Size:</span> ${waitlistData.groupSize} people</p>
          `
              : ""
          }
        </div>
        `
            : ""
        }

        ${
          waitlistData.travelDates
            ? `
        <div class="section">
          <h2>📅 Travel Plans</h2>
          <p><span class="label">Preferred Travel Dates:</span> ${
            waitlistData.travelDates
          }</p>
          ${
            waitlistData.flexibleDates
              ? `
            <p><span class="label">Flexible Dates:</span> Yes</p>
          `
              : ""
          }
          ${
            waitlistData.budget
              ? `
            <p><span class="label">Budget Range:</span> ${waitlistData.budget}</p>
          `
              : ""
          }
        </div>
        `
            : ""
        }

        ${
          waitlistData.comments
            ? `
        <div class="section">
          <h2>💭 Additional Comments</h2>
          <p style="background: #f8f9fa; padding: 15px; border-radius: 5px; margin: 0;">
            "${waitlistData.comments}"
          </p>
        </div>
        `
            : ""
        }

        <div class="section">
          <h2>📊 Lead Quality</h2>
          <div class="grid-2">
            <div>
              <p><span class="label">Lead Type:</span> General Interest</p>
              <p><span class="label">Source:</span> Homepage</p>
            </div>
            <div>
              <p><span class="label">Information Provided:</span> ${
                Object.keys(waitlistData).length - 2
              } fields</p>
              <p><span class="label">Follow-up Priority:</span> ${
                waitlistData.phone || waitlistData.interests ? "High" : "Medium"
              }</p>
            </div>
          </div>
        </div>

        <div style="text-align: center; margin-top: 30px;">
          <a href="mailto:${waitlistData.email}" 
             style="background: #7c3aed; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block; margin: 5px;">
            📧 Send Welcome Email
          </a>
          ${
            waitlistData.phone
              ? `
          <a href="tel:${waitlistData.phone}" 
             style="background: #10b981; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block; margin: 5px;">
            📞 Call Customer
          </a>
          `
              : ""
          }
          <a href="${process.env.ADMIN_URL || "#"}/home-waitlist" 
             style="background: #6b7280; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block; margin: 5px;">
            📋 View All Leads
          </a>
        </div>
      </div>

      <div class="footer">
        <p>This email was automatically generated from the Solo HeliSki Homepage Waitlist Form.</p>
        <p>© ${new Date().getFullYear()} Solo HeliSki. All rights reserved.</p>
      </div>
    </body>
    </html>
  `;
};

// ✅ Helper function to format countries list
const formatCountries = (countries) => {
  if (!countries || countries.length === 0) {
    return "your selected destinations";
  }
  if (countries.length === 1) {
    return countries[0];
  }
  if (countries.length === 2) {
    return `${countries[0]} and ${countries[1]}`;
  }
  // More than 2 countries: "Canada, Alaska, and Japan"
  const lastCountry = countries[countries.length - 1];
  const otherCountries = countries.slice(0, -1).join(", ");
  return `${otherCountries}, and ${lastCountry}`;
};

// ✅ Email template function for user confirmation (home waitlist)
const generateUserConfirmationEmailHome = (waitlistData) => {
  const countries = waitlistData.preferredDestinations || [];
  const countriesText = formatCountries(countries);
  const datesText = waitlistData.preferredDates || "your preferred dates";
  const tripsUrl = `${
    process.env.FRONTEND_URL || "https://soloheliski.com"
  }/trips`;

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body {
          font-family: 'MyCustomFont', 'Eurostile', 'Arial', sans-serif;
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
        .important-notice {
          background-color: #fff3cd;
          border-left: 4px solid #ffc107;
          padding: 20px;
          margin: 30px 0;
          border-radius: 5px;
        }
        .important-notice strong {
          color: #856404;
          display: block;
          margin-bottom: 10px;
          font-size: 16px;
        }
        .important-notice p {
          color: #856404;
          margin: 0;
          line-height: 1.6;
        }
        .tagline {
          background: linear-gradient(135deg, #f0f9ff, #e0f2fe);
          padding: 20px;
          text-align: center;
          border-radius: 8px;
          margin: 30px 0;
        }
        .tagline p {
          margin: 0;
          font-size: 18px;
          font-weight: 600;
          color: #0c4a6e;
        }
        .cta-button {
          background: #174491;
          color: white;
          padding: 14px 32px;
          text-decoration: none;
          border-radius: 6px;
          display: inline-block;
          margin: 30px auto;
          font-weight: 600;
          font-size: 16px;
          text-align: center;
          transition: background-color 0.3s;
        }
        .cta-button:hover {
          background: #133674;
        }
        .button-container {
          text-align: center;
          margin: 40px 0;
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
          <div style="margin-bottom: 20px; padding-bottom: 15px; border-bottom: 1px solid #e5e7eb;">
            <div style="font-size: 12px; color: #666; margin-bottom: 5px;">
              <strong>To:</strong> ${waitlistData.email || ''}
              ${waitlistData.userId ? `<a href="${process.env.FRONTEND_URL || 'https://soloheliski.com'}/unsubscribe?userId=${waitlistData.userId}" style="color: #174491; text-decoration: none; margin-left: 10px;">Unsubscribe</a>` : `<a href="${process.env.FRONTEND_URL || 'https://soloheliski.com'}/unsubscribe?email=${encodeURIComponent(waitlistData.email || '')}" style="color: #174491; text-decoration: none; margin-left: 10px;">Unsubscribe</a>`}
            </div>
          </div>
          <div class="greeting">
            Hi ${waitlistData.firstName},
          </div>

          <div class="main-message">
            <p>
              You're on the joint waiting list for <strong>${countriesText}</strong>${
    waitlistData.preferredDates ? ` on <strong>${datesText}</strong>` : ""
  }.
            </p>
          </div>

          <div class="important-notice">
            <strong>Important:</strong>
            <p>
              A waiting list is not a confirmed booking. Once we have enough interested skiers & riders, we'll convert this into a bookable trip and email you to pay a deposit so we can charter the heli for your desired destination and dates.
            </p>
          </div>

          <p style="font-size: 16px; color: #555; line-height: 1.8; margin: 30px 0;">
            Stay tuned; when the storm lines up, we move fast.
          </p>

          <div class="tagline">
            <p>More runs. More powder. More heli.</p>
          </div>

          <div class="button-container">
            <a href="${tripsUrl}" class="cta-button" style="background: #174491; color: #ffffff !important; padding: 14px 32px; text-decoration: none; border-radius: 6px; display: inline-block; margin: 30px auto; font-weight: 600; font-size: 16px; text-align: center;">
              See Trips →
            </a>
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
  `;
};

// ✅ Function to send user confirmation email (home waitlist)
const sendUserConfirmationEmailHome = async (waitlistData) => {
  try {
    // Format countries for subject line
    const countries = waitlistData.preferredDestinations || [];
    let countriesText = "your selected destinations";
    if (countries.length === 1) {
      countriesText = countries[0];
    } else if (countries.length === 2) {
      countriesText = `${countries[0]} and ${countries[1]}`;
    } else if (countries.length > 2) {
      const lastCountry = countries[countries.length - 1];
      const otherCountries = countries.slice(0, -1).join(", ");
      countriesText = `${otherCountries}, and ${lastCountry}`;
    }

    const datesText = waitlistData.preferredDates || "your preferred dates";
    const subject = `You've joined the SoloHeliSki Waiting List for ${countriesText}${
      waitlistData.preferredDates ? ` on ${datesText}` : ""
    }`;

    const mailOptions = {
      from: `Solo HeliSki <${
        process.env.EMAIL_USER || "noreply@soloheliski.com"
      }>`,
      to: waitlistData.email,
      subject: subject,
      html: generateUserConfirmationEmailHome(waitlistData),
    };

    const result = await transporter.sendMail(mailOptions);
    console.log("✅ User confirmation email sent successfully (home waitlist)");
    return { success: true, messageId: result.messageId };
  } catch (error) {
    console.error(
      "❌ Failed to send user confirmation email (home waitlist):",
      error
    );
    return { success: false, error: error.message };
  }
};

// ✅ Function to send home waitlist notification email
const sendHomeWaitlistNotification = async (waitlistData) => {
  try {
    const mailOptions = {
      from: `Solo HeliSki Waitlist <${
        process.env.EMAIL_USER || "noreply@solohéliski.com"
      }>`,
      to: process.env.BOOKING_EMAIL || "leads@solohéliski.com",
      subject: `📝 New Homepage Lead - ${waitlistData.firstName} ${
        waitlistData.lastName || ""
      }`,
      html: generateHomeWaitlistEmail(waitlistData),
    };

    const result = await transporter.sendMail(mailOptions);
    console.log("✅ Home waitlist notification email sent successfully");
    return { success: true, messageId: result.messageId };
  } catch (error) {
    console.error("❌ Failed to send home waitlist notification email:", error);
    return { success: false, error: error.message };
  }
};

// Create Waitlist Entry
const createHomeWaitlist = async (req, res) => {
  try {
    const waitlistData = req.body;
    const { recaptchaToken, agreedToPrivacy, mailingNotMandatory, userId } = waitlistData; // ✅ Extract token and agreements from body

    // ✅ Get IP address (used for verification)
    const ip = req.headers["x-forwarded-for"] || req.socket.remoteAddress;

    // ✅ Validate Privacy Policy agreement
    if (!agreedToPrivacy) {
      return res.status(400).json({
        success: false,
        message: "You must agree to the Privacy Policy to proceed",
      });
    }

    // ✅ Validate Mailing List agreement (mandatory)
    if (!mailingNotMandatory) {
      return res.status(400).json({
        success: false,
        message: "You must agree to join the mailing list to proceed",
      });
    }

    // ✅ Verify reCAPTCHA
    const recaptchaResult = await verifyRecaptcha(recaptchaToken, ip);

    if (!recaptchaResult.success) {
      return res.status(400).json({
        success: false,
        message: "reCAPTCHA verification failed",
        errors: recaptchaResult.errors,
      });
    }

    // ✅ Basic validation
    if (!waitlistData.firstName || !waitlistData.email) {
      return res.status(400).json({
        success: false,
        message: "First name and email are required",
      });
    }

    // ✅ Handle userId - set to null if invalid
    let cleanedUserId = null;
    if (userId && userId !== "null" && userId !== "undefined" && userId !== "" && userId !== "Not provided") {
      cleanedUserId = userId;
    }

    console.log("🔍 Debug - userId:", userId, "cleanedUserId:", cleanedUserId, "mailingNotMandatory:", mailingNotMandatory);

    // ✅ Since mailing list is now mandatory, always send emails and update user preferences
    let shouldSendEmail = true;
    if (cleanedUserId) {
      // Update user's emailNotification to true since mailing list is mandatory
      console.log("🔔 Mailing list is mandatory, updating emailNotification to true for userId:", cleanedUserId);
      const updatedUser = await User.findByIdAndUpdate(
        cleanedUserId,
        { emailNotification: true },
        { new: true, runValidators: true }
      );
      
      if (!updatedUser) {
        console.error("❌ User not found for userId:", cleanedUserId);
      } else {
        console.log("✅ Updated emailNotification to true for user:", cleanedUserId, "Current value:", updatedUser.emailNotification);
      }
    }

    // ✅ Create new record with cleaned userId
    const newEntry = await HomeWaitlist.create({
      ...waitlistData,
      userId: cleanedUserId,
    });

    // ✅ Send email notification to admin
    const adminEmailResult = await sendHomeWaitlistNotification(
      newEntry.toObject()
    );

    // ✅ Send confirmation email to user only if they should receive emails
    let userEmailResult = { success: true, message: "Email skipped per user preference" };
    if (shouldSendEmail) {
      userEmailResult = await sendUserConfirmationEmailHome(
        { ...newEntry.toObject(), userId: cleanedUserId || null }
      );
    }

    if (!adminEmailResult.success) {
      console.warn(
        "⚠️ Home waitlist saved but admin email notification failed:",
        adminEmailResult.error
      );
    }

    if (!userEmailResult.success) {
      console.warn(
        "⚠️ Home waitlist saved but user confirmation email failed:",
        userEmailResult.error
      );
    }

    res.status(201).json({
      success: true,
      message: "Waitlist form submitted successfully!",
      data: newEntry,
      adminEmailSent: adminEmailResult.success,
      userEmailSent: userEmailResult.success,
    });
  } catch (error) {
    console.error("Error submitting waitlist form:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
};

// Get All Waitlist Entries (for admin or dashboard)
const getHomeWaitlists = async (req, res) => {
  try {
    const entries = await HomeWaitlist.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: entries });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching waitlist entries",
      error: error.message,
    });
  }
};

module.exports = {
  createHomeWaitlist,
  getHomeWaitlists,
};
