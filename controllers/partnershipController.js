const Partnership = require("../models/partnershipModel");
const User = require("../models/userModel");
const verifyRecaptcha = require("../utils/verifyRecaptcha");
const transporter = require("../config/email");

const generatePartnershipEmail = (partnershipData) => {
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
          border-left: 4px solid #174491;
        }
        .label {
          font-weight: bold;
          color: #174491;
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
          background-color: #fff3cd;
          padding: 15px;
          border-radius: 5px;
          border-left: 4px solid #ffc107;
        }
      </style>
    </head>
    <body>
      <div class="header">
        <div class="logo-container">
          <img src="https://res.cloudinary.com/dbzqkc8w1/image/upload/v1762009859/logo_k5gcym.png" alt="SoloHeliSki Logo" style="max-width: 200px; height: auto; margin-bottom: 20px;">
          <p class="slogan">The world's largest platform matching solos into exclusive groups for more heli runs.</p>
        </div>
        <h1>🚁 New Partnership Application</h1>
        <p>Solo HeliSki - Business Partnership Opportunity</p>
      </div>
      
      <div class="content">
        <div class="highlight">
          <strong>New partnership application received on ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}</strong>
        </div>

        <div class="section">
          <h2>🏢 Company Information</h2>
          <p><span class="label">Company Name:</span> ${
            partnershipData.companyName || "Not provided"
          }</p>
          <p><span class="label">Contact Person:</span> ${
            partnershipData.contactName || "Not provided"
          }</p>
          <p><span class="label">Email:</span> <a href="mailto:${
            partnershipData.email
          }">${partnershipData.email}</a></p>
          <p><span class="label">Phone:</span> <a href="tel:${
            partnershipData.phone
          }">${partnershipData.phone || "Not provided"}</a></p>
          <p><span class="label">Website:</span> ${
            partnershipData.website
              ? `<a href="${partnershipData.website}" target="_blank">${partnershipData.website}</a>`
              : "Not provided"
          }</p>
        </div>

        <div class="section">
          <h2>📍 Business Details</h2>
          <p><span class="label">Operating Location:</span> ${
            partnershipData.operatingLocation || "Not provided"
          }</p>
          <p><span class="label">Years in Business:</span> ${
            partnershipData.yearsInBusiness || "Not provided"
          }</p>
          <p><span class="label">Seasonal Operation:</span> ${
            partnershipData.seasonalOperation ? "Yes" : "No"
          }</p>
          ${
            partnershipData.certifications
              ? `<p><span class="label">Certifications:</span> ${partnershipData.certifications}</p>`
              : ""
          }
        </div>

        <div class="section">
          <h2>📝 Operation Description</h2>
          <p>${
            partnershipData.operationDescription || "No description provided."
          }</p>
        </div>

        <div class="section">
          <h2>🎯 Partnership Goals</h2>
          <p>${
            partnershipData.partnershipGoals || "No specific goals provided."
          }</p>
        </div>

        <div style="text-align: center; margin-top: 30px;">
          <a href="mailto:${partnershipData.email}" 
             style="background: #174491; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block;">
            📧 Reply to Applicant
          </a>
        </div>
      </div>

      <div class="footer">
        <p>This email was automatically generated from the Solo HeliSki Partnership Application Form.</p>
        <p>© ${new Date().getFullYear()} Solo HeliSki. All rights reserved.</p>
      </div>
    </body>
    </html>
  `;
};

// ✅ Helper function to get first name
const getFirstName = (fullName) => {
  if (!fullName) return '';
  return fullName.trim().split(/\s+/)[0];
};

// ✅ Email template function for customer confirmation
const generateCustomerConfirmationEmail = (partnershipData) => {
  const firstName = getFirstName(partnershipData.contactName);
  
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
              <strong>To:</strong> ${partnershipData.email || ''}
              ${partnershipData.userId ? `<a href="${process.env.FRONTEND_URL || 'https://soloheliski.com'}/unsubscribe?userId=${partnershipData.userId}" style="color: #174491; text-decoration: none; margin-left: 10px;">Unsubscribe</a>` : `<a href="${process.env.FRONTEND_URL || 'https://soloheliski.com'}/unsubscribe?email=${encodeURIComponent(partnershipData.email || '')}" style="color: #174491; text-decoration: none; margin-left: 10px;">Unsubscribe</a>`}
            </div>
          </div>
          <div class="greeting">
            Hi ${firstName || 'there'},
          </div>

          <div class="main-message">
            <p>
              Thanks for your interest in working with SoloHeliSki. Our team is reviewing your submission now and will follow up with next steps.
            </p>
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

const sendPartnershipNotification = async (partnershipData) => {
  try {
    const mailOptions = {
      from: `Solo HeliSki Partnerships <${
        process.env.EMAIL_USER || "noreply@solohéliski.com"
      }>`,
      to: process.env.PARTNERSHIP_EMAIL || "admin@solohéliski.com",
      subject: `🤝 New Partnership Application - ${
        partnershipData.companyName || "Unknown Company"
      }`,
      html: generatePartnershipEmail(partnershipData),
    };

    const result = await transporter.sendMail(mailOptions);
    console.log("✅ Partnership notification email sent successfully to admin");
    return { success: true, messageId: result.messageId };
  } catch (error) {
    console.error("❌ Failed to send partnership notification email:", error);
    return { success: false, error: error.message };
  }
};

const sendCustomerConfirmationEmail = async (partnershipData) => {
  console.log(partnershipData.email);
  try {
    const mailOptions = {
      from: `Solo HeliSki Partnerships <${
        process.env.EMAIL_USER || "noreply@solohéliski.com"
      }>`,
      to: partnershipData.email,
      subject: `We've Received Your Submission — SoloHeliSki`,
      html: generateCustomerConfirmationEmail(partnershipData),
    };

    const result = await transporter.sendMail(mailOptions);
    console.log("✅ Customer confirmation email sent successfully");
    return { success: true, messageId: result.messageId };
  } catch (error) {
    console.error("❌ Failed to send customer confirmation email:", error);
    return { success: false, error: error.message };
  }
};

exports.createPartnership = async (req, res) => {
  try {
    const {
      companyName,
      contactName,
      email,
      phone,
      operatingLocation,
      website,
      yearsInBusiness,
      seasonalOperation,
      certifications,
      operationDescription,
      partnershipGoals,
      recaptchaToken,
      agreedToTerms,
      agreedToPrivacy,
      mailingNotMandatory,
      userId,
    } = req.body;

    // ✅ Validate Terms & Conditions agreement
    if (!agreedToTerms) {
      return res.status(400).json({
        success: false,
        message: "You must agree to the Terms & Conditions to proceed",
      });
    }

    // ✅ Validate Privacy Policy agreement
    if (!agreedToPrivacy) {
      return res.status(400).json({
        success: false,
        message: "You must agree to the Privacy Policy to proceed",
      });
    }

    // ✅ Validate reCAPTCHA
    const ip = req.headers["x-forwarded-for"] || req.socket.remoteAddress;
    const recaptchaResult = await verifyRecaptcha(recaptchaToken, ip);

    if (!recaptchaResult.success) {
      return res.status(400).json({
        success: false,
        message: "reCAPTCHA verification failed",
        errors: recaptchaResult.errors,
      });
    }

    // ✅ Handle userId - set to null if invalid
    let cleanedUserId = null;
    if (userId && userId !== "null" && userId !== "undefined" && userId !== "" && userId !== "Not provided") {
      cleanedUserId = userId;
    }

    console.log("🔍 Debug - userId:", userId, "cleanedUserId:", cleanedUserId, "mailingNotMandatory:", mailingNotMandatory);

    // ✅ Check if user should receive email
    let shouldSendEmail = true;
    if (cleanedUserId) {
      // If userId is present, check user's emailNotification preference
      
      // If user checked "I agree to joining the mailing list", update emailNotification to true
      if (mailingNotMandatory === true || mailingNotMandatory === "true") {
        console.log("🔔 User checked mailing list checkbox, updating emailNotification to true for userId:", cleanedUserId);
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
      
      // Check updated emailNotification preference
      const user = await User.findById(cleanedUserId);
      if (!user) {
        console.error("❌ User not found after update for userId:", cleanedUserId);
        shouldSendEmail = false;
      } else {
        console.log("📧 Current emailNotification value for user:", cleanedUserId, "is:", user.emailNotification);
        if (user.emailNotification === false) {
          shouldSendEmail = false;
        }
      }
    } else {
      // If userId is not present, check mailingNotMandatory checkbox
      // mailingNotMandatory = true (checked "I agree to joining the mailing list") = wants emails
      // mailingNotMandatory = false (unchecked) = doesn't want emails
      if (mailingNotMandatory === false || mailingNotMandatory === undefined) {
        shouldSendEmail = false;
      }
    }

    // ✅ Save to DB
    const partnership = new Partnership({
      companyName,
      contactName,
      email,
      phone,
      operatingLocation,
      website,
      yearsInBusiness,
      seasonalOperation,
      certifications,
      operationDescription,
      partnershipGoals,
      userId: cleanedUserId,
      agreedToTerms,
      agreedToPrivacy,
      mailingNotMandatory: mailingNotMandatory || false,
    });

    await partnership.save();

    // ✅ Send email notification to admin
    const adminEmailResult = await sendPartnershipNotification({
      companyName,
      contactName,
      email,
      phone,
      operatingLocation,
      website,
      yearsInBusiness,
      seasonalOperation,
      certifications,
      operationDescription,
      partnershipGoals,
    });

    if (!adminEmailResult.success) {
      console.warn(
        "⚠️ Partnership saved but admin email notification failed:",
        adminEmailResult.error
      );
    }

    // ✅ Send confirmation email to customer only if they should receive emails
    let customerEmailResult = { success: true, message: "Email skipped per user preference" };
    if (shouldSendEmail) {
      customerEmailResult = await sendCustomerConfirmationEmail({
        companyName,
        contactName,
        email,
        phone,
        operatingLocation,
        website,
        yearsInBusiness,
        seasonalOperation,
        certifications,
        operationDescription,
        partnershipGoals,
        userId: cleanedUserId || null,
      });
    }

    if (!customerEmailResult.success) {
      console.warn(
        "⚠️ Partnership saved but customer confirmation email failed:",
        customerEmailResult.error
      );
    }

    res.status(201).json({
      success: true,
      message: "Partnership application submitted successfully",
      partnership,
      adminEmailSent: adminEmailResult.success,
      customerEmailSent: customerEmailResult.success,
    });
  } catch (error) {
    console.error("Error submitting partnership:", error.message);
    res.status(500).json({
      success: false,
      message: "Server error while submitting partnership",
    });
  }
};
