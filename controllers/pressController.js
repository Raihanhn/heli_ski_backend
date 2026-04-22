const MediaInquiry = require("../models/pressModel");
const User = require("../models/userModel");
const verifyRecaptcha = require("../utils/verifyRecaptcha");
const transporter = require("../config/email");

// ✅ Helper function to handle undefined/null values
const getValue = (value, defaultValue = "Not provided") => {
  if (value === undefined || value === null || value === "" || value === "undefined" || value === "null") {
    return defaultValue;
  }
  return String(value).trim();
};

// ✅ Email template function for media inquiries
const generateMediaInquiryEmail = (inquiryData) => {
  const formatAudienceSize = (size) => {
    if (!size || size === "Not provided") return "Not provided";
    return parseInt(size).toLocaleString();
  };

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
          border-left: 4px solid #8B4513;
        }
        .contact-section {
          border-left-color: #8B4513;
        }
        .media-section {
          border-left-color: #4169E1;
        }
        .inquiry-section {
          border-left-color: #32CD32;
        }
        .project-section {
          border-left-color: #FF6347;
        }
        .label {
          font-weight: bold;
          color: #8B4513;
          display: inline-block;
          min-width: 200px;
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
          margin-bottom: 20px;
        }
        .grid-2 {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 15px;
        }
        .badge {
          display: inline-block;
          background: #f8f9fa;
          padding: 6px 12px;
          border-radius: 20px;
          border: 1px solid #dee2e6;
          margin: 2px;
          font-size: 0.9em;
        }
        .btn {
          background: #8B4513;
          color: white;
          padding: 12px 25px;
          text-decoration: none;
          border-radius: 5px;
          display: inline-block;
          margin: 5px;
        }
        .btn-secondary {
          background: #4169E1;
        }
        .urgency-high {
          background: #ffebee;
          border-left: 4px solid #f44336;
          padding: 10px;
          border-radius: 5px;
          margin: 10px 0;
        }
      </style>
    </head>
    <body>
      <div class="header">
        <div class="logo-container">
          <img src="https://res.cloudinary.com/dbzqkc8w1/image/upload/v1762009859/logo_k5gcym.png" alt="SoloHeliSki Logo" style="max-width: 200px; height: auto; margin-bottom: 20px;">
          <p class="slogan">The world's largest platform matching solos into exclusive groups for more heli runs.</p>
        </div>
        <h1>📰 New Media Inquiry</h1>
        <p>Solo HeliSki - Press & Media</p>
      </div>
      
      <div class="content">
        <div class="highlight">
          <strong>New media inquiry received on ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}</strong>
        </div>

        <div class="section contact-section">
          <h2>👤 Contact Information</h2>
          <div class="grid-2">
            <div>
              <p><span class="label">Full Name:</span> ${getValue(inquiryData.fullName)}</p>
              <p><span class="label">Email:</span> <a href="mailto:${getValue(inquiryData.email, "#")}">${getValue(inquiryData.email)}</a></p>
              <p><span class="label">Phone:</span> <a href="tel:${getValue(inquiryData.phone, "")}">${getValue(inquiryData.phone)}</a></p>
            </div>
            <div>
              <p><span class="label">Job Title:</span> ${getValue(inquiryData.jobTitle)}</p>
              <p><span class="label">Organization:</span> ${getValue(inquiryData.organization)}</p>
            </div>
          </div>
        </div>

        <div class="section media-section">
          <h2>📊 Media Details</h2>
          <div class="grid-2">
            <div>
              <p><span class="label">Media Type:</span> ${getValue(inquiryData.mediaType)}</p>
              <p><span class="label">Publication:</span> ${getValue(inquiryData.publicationName)}</p>
            </div>
            <div>
              <p><span class="label">Audience Size:</span> ${formatAudienceSize(inquiryData.audienceSize)}</p>
              <p><span class="label">Inquiry Type:</span> ${getValue(inquiryData.inquiryType)}</p>
            </div>
          </div>
        </div>

        <div class="section inquiry-section">
          <h2>🎯 Inquiry Details</h2>
          <div class="grid-2">
            <div>
              <p><span class="label">Subject:</span> ${getValue(inquiryData.subject)}</p>
              <p><span class="label">Preferred Format:</span> ${getValue(inquiryData.format)}</p>
            </div>
            <div>
              <p><span class="label">Deadline:</span> ${getValue(inquiryData.deadline, "Not specified")}</p>
            </div>
          </div>
          
          ${getValue(inquiryData.distributionChannels) !== "Not provided" ? `
          <div style="margin-top: 15px;">
            <p><span class="label">Distribution Channels:</span></p>
            <p>${getValue(inquiryData.distributionChannels)}</p>
          </div>
          ` : ''}
        </div>

        <div class="section project-section">
          <h2>📋 Project Requirements</h2>
          ${getValue(inquiryData.requests) !== "Not provided" ? `
          <p><span class="label">Specific Requests:</span></p>
          <p>${getValue(inquiryData.requests)}</p>
          ` : ''}
          
          ${getValue(inquiryData.portfolio) !== "Not provided" ? `
          <div style="margin-top: 15px;">
            <p><span class="label">Portfolio/Work Samples:</span> <a href="${getValue(inquiryData.portfolio)}" target="_blank">View Portfolio</a></p>
          </div>
          ` : ''}
        </div>

        ${getValue(inquiryData.additionalInfo) !== "Not provided" ? `
        <div class="section">
          <h2>💭 Additional Information</h2>
          <p>${getValue(inquiryData.additionalInfo)}</p>
        </div>
        ` : ''}

        ${getValue(inquiryData.deadline) !== "Not provided" && getValue(inquiryData.deadline) !== "Not specified" ? `
        <div class="urgency-high">
          <strong>⏰ Deadline Alert:</strong> This inquiry has a deadline of ${getValue(inquiryData.deadline)}
        </div>
        ` : ''}

        <div style="text-align: center; margin-top: 30px;">
          <a href="mailto:${getValue(inquiryData.email, "#")}" class="btn">
            📧 Reply to Media Contact
          </a>
          ${getValue(inquiryData.portfolio) !== "Not provided" ? `
          <a href="${getValue(inquiryData.portfolio)}" target="_blank" class="btn btn-secondary">
            📁 View Portfolio
          </a>
          ` : ''}
          ${getValue(inquiryData.phone) !== "Not provided" ? `
          <a href="tel:${getValue(inquiryData.phone)}" class="btn" style="background: #32CD32;">
            📞 Call Contact
          </a>
          ` : ''}
        </div>
      </div>

      <div class="footer">
        <p>This email was automatically generated from the Solo HeliSki Media Inquiry Form.</p>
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
const generateCustomerMediaConfirmationEmail = (inquiryData) => {
  const firstName = getFirstName(getValue(inquiryData.fullName));
  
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
              <strong>To:</strong> ${inquiryData.email || ''}
              ${inquiryData.userId ? `<a href="${process.env.FRONTEND_URL || 'https://soloheliski.com'}/unsubscribe?userId=${inquiryData.userId}" style="color: #174491; text-decoration: none; margin-left: 10px;">Unsubscribe</a>` : `<a href="${process.env.FRONTEND_URL || 'https://soloheliski.com'}/unsubscribe?email=${encodeURIComponent(inquiryData.email || '')}" style="color: #174491; text-decoration: none; margin-left: 10px;">Unsubscribe</a>`}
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

// ✅ Function to send media inquiry notification email to ADMIN
const sendMediaInquiryNotification = async (inquiryData) => {
  try {
    const mailOptions = {
      from: `Solo HeliSki Media Relations <${process.env.EMAIL_USER || "noreply@solohéliski.com"}>`,
      to: process.env.PRESS_EMAIL || "media@solohéliski.com",
      subject: `📰 New Media Inquiry - ${getValue(inquiryData.fullName)} from ${getValue(inquiryData.organization)}`,
      html: generateMediaInquiryEmail(inquiryData),
    };

    const result = await transporter.sendMail(mailOptions);
    console.log("✅ Media inquiry notification email sent successfully to admin");
    return { success: true, messageId: result.messageId };
  } catch (error) {
    console.error("❌ Failed to send media inquiry notification email:", error);
    return { success: false, error: error.message };
  }
};

// ✅ Function to send confirmation email to CUSTOMER
const sendCustomerMediaConfirmationEmail = async (inquiryData) => {
  try {
    const mailOptions = {
      from: `Solo HeliSki Media Relations <${process.env.EMAIL_USER || "noreply@solohéliski.com"}>`,
      to: inquiryData.email,
      subject: `We've Received Your Submission — SoloHeliSki`,
      html: generateCustomerMediaConfirmationEmail(inquiryData),
    };

    const result = await transporter.sendMail(mailOptions);
    console.log("✅ Customer confirmation email sent successfully");
    return { success: true, messageId: result.messageId };
  } catch (error) {
    console.error("❌ Failed to send customer confirmation email:", error);
    return { success: false, error: error.message };
  }
};

exports.submitMediaInquiry = async (req, res) => {
  try {
    // ✅ Clean the data first to ensure no undefined values
    const cleanData = (data) => {
      const cleaned = {};
      for (const key in data) {
        // Handle userId specially - keep it as null if not provided, don't convert to "Not provided"
        if (key === "userId") {
          if (data[key] === undefined || data[key] === null || data[key] === "" || data[key] === "null" || data[key] === "undefined" || data[key] === "Not provided") {
            cleaned[key] = null;
          } else {
            cleaned[key] = data[key];
          }
        } else {
          cleaned[key] = getValue(data[key]);
        }
      }
      return cleaned;
    };

    const rawData = {
      fullName,
      email,
      phone,
      jobTitle,
      organization,
      mediaType,
      publicationName,
      audienceSize,
      inquiryType,
      deadline,
      subject,
      format,
      distributionChannels,
      portfolio,
      requests,
      additionalInfo,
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

    // ✅ Clean all data
    const cleanedData = cleanData(rawData);

    const token = getValue(cleanedData.recaptchaToken);
    
    if (token === "Not provided") {
      return res.status(400).json({
        success: false,
        message: "Missing reCAPTCHA token",
      });
    }

    // ✅ Verify reCAPTCHA
    const ip = req.headers["x-forwarded-for"] || req.socket.remoteAddress;
    const recaptchaResult = await verifyRecaptcha(token, ip);

    if (!recaptchaResult.success) {
      return res.status(400).json({
        success: false,
        message: "reCAPTCHA verification failed",
        errors: recaptchaResult.errors,
      });
    }

    // ✅ Remove recaptchaToken from data before saving to DB
    const { recaptchaToken: _, ...dataForDb } = cleanedData;

    console.log("🔍 Debug - userId:", dataForDb.userId, "mailingNotMandatory:", mailingNotMandatory, "type:", typeof mailingNotMandatory);

    // ✅ Check if user should receive email
    let shouldSendEmail = true;
    if (dataForDb.userId) {
      // If userId is present, check user's emailNotification preference
      
      // If user checked "I agree to joining the mailing list", update emailNotification to true
      if (mailingNotMandatory === true || mailingNotMandatory === "true") {
        console.log("🔔 User checked mailing list checkbox, updating emailNotification to true for userId:", dataForDb.userId);
        const updatedUser = await User.findByIdAndUpdate(
          dataForDb.userId,
          { emailNotification: true },
          { new: true, runValidators: true }
        );
        
        if (!updatedUser) {
          console.error("❌ User not found for userId:", dataForDb.userId);
        } else {
          console.log("✅ Updated emailNotification to true for user:", dataForDb.userId, "Current value:", updatedUser.emailNotification);
        }
      }
      
      // Check updated emailNotification preference
      const user = await User.findById(dataForDb.userId);
      if (!user) {
        console.error("❌ User not found after update for userId:", dataForDb.userId);
        shouldSendEmail = false;
      } else {
        console.log("📧 Current emailNotification value for user:", dataForDb.userId, "is:", user.emailNotification);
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
    const inquiry = await MediaInquiry.create(dataForDb);

    // ✅ Send email notification to admin
    const adminEmailResult = await sendMediaInquiryNotification(dataForDb);

    if (!adminEmailResult.success) {
      console.warn("⚠️ Media inquiry saved but admin email notification failed:", adminEmailResult.error);
    }

    // ✅ Send confirmation email to customer only if they should receive emails
    let customerEmailResult = { success: true, message: "Email skipped per user preference" };
    if (shouldSendEmail) {
      customerEmailResult = await sendCustomerMediaConfirmationEmail({
        fullName: getValue(fullName),
        email: getValue(email),
        organization: getValue(organization),
        userId: dataForDb.userId || null,
      });
    }

    if (!customerEmailResult.success) {
      console.warn("⚠️ Media inquiry saved but customer confirmation email failed:", customerEmailResult.error);
    }

    res.status(201).json({
      success: true,
      message: "Media inquiry submitted successfully!",
      inquiry,
      adminEmailSent: adminEmailResult.success,
      customerEmailSent: customerEmailResult.success,
    });
  } catch (error) {
    console.error("Error submitting media inquiry:", error);
    res.status(500).json({
      success: false,
      message: "Server error while submitting media inquiry",
    });
  }
};

// ✅ Unsubscribe from emails
exports.unsubscribeFromEmails = async (req, res) => {
  try {
    const { userId, email } = req.query;

    // If userId is provided, update user's emailNotification
    if (userId && userId !== "null" && userId !== "undefined") {
      const User = require("../models/userModel");
      const user = await User.findByIdAndUpdate(
        userId,
        { emailNotification: false },
        { new: true }
      );

      if (!user) {
        return res.status(404).json({
          success: false,
          message: "User not found",
        });
      }

      return res.status(200).json({
        success: true,
        message: "You have been unsubscribed from our mailing list.",
      });
    }

    // If no userId but email is provided, update mailingNotMandatory in all relevant models
    if (email) {
      const decodedEmail = decodeURIComponent(email).toLowerCase().trim();
      const MediaInquiry = require("../models/pressModel");
      const InfluencerApplication = require("../models/influencerModel");
      const Partnership = require("../models/partnershipModel");
      const WorkWithUs = require("../models/workWithUsModel");
      const Waitlist = require("../models/waitlistModel");
      const HomeWaitlist = require("../models/homeWaitlistModel");
      
      // Update all models with the email
      const [mediaResult, influencerResult, partnershipResult, workWithUsResult, waitlistResult, homeWaitlistResult] = await Promise.all([
        MediaInquiry.updateMany(
          { email: decodedEmail },
          { 
            $set: { 
              mailingNotMandatory: true,
            }
          }
        ),
        InfluencerApplication.updateMany(
          { email: decodedEmail },
          { 
            $set: { 
              mailingNotMandatory: true,
            }
          }
        ),
        Partnership.updateMany(
          { email: decodedEmail },
          { 
            $set: { 
              mailingNotMandatory: true,
            }
          }
        ),
        WorkWithUs.updateMany(
          { email: decodedEmail },
          { 
            $set: { 
              mailingNotMandatory: true,
            }
          }
        ),
        Waitlist.updateMany(
          { email: decodedEmail },
          { 
            $set: { 
              agreeToMailingList: false,
            }
          }
        ),
        HomeWaitlist.updateMany(
          { email: decodedEmail },
          { 
            $set: { 
              mailingNotMandatory: true,
            }
          }
        ),
      ]);

      const totalUpdated = mediaResult.modifiedCount + influencerResult.modifiedCount + partnershipResult.modifiedCount + workWithUsResult.modifiedCount + waitlistResult.modifiedCount + homeWaitlistResult.modifiedCount;

      return res.status(200).json({
        success: true,
        message: "You have been unsubscribed from our mailing list.",
        recordsUpdated: totalUpdated,
      });
    }

    return res.status(400).json({
      success: false,
      message: "Either userId or email is required",
    });
  } catch (error) {
    console.error("Error unsubscribing from emails:", error);
    res.status(500).json({
      success: false,
      message: "Server error while unsubscribing",
    });
  }
};