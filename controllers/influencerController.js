const InfluencerApplication = require("../models/influencerModel");
const User = require("../models/userModel");
const verifyRecaptcha = require("../utils/verifyRecaptcha");
const transporter = require("../config/email");

// ✅ Helper function to handle undefined/null values
const getValue = (value, defaultValue = "Not provided") => {
  return value !== undefined && value !== null && value !== ""
    ? value
    : defaultValue;
};

// ✅ Email template function for influencer applications
const generateInfluencerEmail = (influencerData) => {
  const formatNumber = (num) => {
    if (!num && num !== 0) return "Not provided";
    return parseInt(num).toLocaleString();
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
          border-left: 4px solid #e44d26;
        }
        .platform-section {
          border-left-color: #405de6;
        }
        .audience-section {
          border-left-color: #ff0050;
        }
        .collaboration-section {
          border-left-color: #00bf6f;
        }
        .label {
          font-weight: bold;
          color: #e44d26;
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
        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 15px;
          margin-top: 15px;
        }
        .stat-item {
          background: #f8f9fa;
          padding: 15px;
          border-radius: 6px;
          text-align: center;
          border: 1px solid #e9ecef;
        }
        .stat-value {
          font-size: 1.2em;
          font-weight: bold;
          color: #e44d26;
        }
        .platform-link {
          color: #405de6;
          text-decoration: none;
        }
        .platform-link:hover {
          text-decoration: underline;
        }
      </style>
    </head>
    <body>
      <div class="header">
        <div class="logo-container">
          <img src="https://res.cloudinary.com/dbzqkc8w1/image/upload/v1762009859/logo_k5gcym.png" alt="SoloHeliSki Logo" style="max-width: 200px; height: auto; margin-bottom: 20px;">
          <p class="slogan">The world's largest platform matching solos into exclusive groups for more heli runs.</p>
        </div>
        <h1>📱 New Influencer Application</h1>
        <p>Solo HeliSki - Influencer Collaboration Opportunity</p>
      </div>
      
      <div class="content">
        <div class="highlight">
          <strong>New influencer application received on ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}</strong>
        </div>

        <div class="section">
          <h2>👤 Personal Information</h2>
          <p><span class="label">Full Name:</span> ${getValue(
            influencerData.fullName
          )}</p>
          <p><span class="label">Email:</span> <a href="mailto:${getValue(
            influencerData.email,
            "No email"
          )}">${getValue(influencerData.email)}</a></p>
          <p><span class="label">Phone:</span> <a href="tel:${getValue(
            influencerData.phone,
            ""
          )}">${getValue(influencerData.phone)}</a></p>
          <p><span class="label">Country:</span> ${getValue(
            influencerData.country
          )}</p>
          <p><span class="label">Location:</span> ${getValue(
            influencerData.location
          )}</p>
          <p><span class="label">Age Group:</span> ${getValue(
            influencerData.ageGroup
          )}</p>
        </div>

        <div class="section platform-section">
          <h2>📊 Platform Statistics</h2>
          <div class="stats-grid">
            ${
              getValue(influencerData.instagramHandle) !== "Not provided"
                ? `
            <div class="stat-item">
              <div>📷 Instagram</div>
              <div class="stat-value">@${getValue(
                influencerData.instagramHandle
              )}</div>
              <div>${formatNumber(
                influencerData.instagramFollowers
              )} followers</div>
            </div>
            `
                : ""
            }
            
            ${
              getValue(influencerData.tiktokHandle) !== "Not provided"
                ? `
            <div class="stat-item">
              <div>🎵 TikTok</div>
              <div class="stat-value">@${getValue(
                influencerData.tiktokHandle
              )}</div>
              <div>${formatNumber(
                influencerData.tiktokFollowers
              )} followers</div>
            </div>
            `
                : ""
            }
            
            ${
              getValue(influencerData.youtubeChannel) !== "Not provided"
                ? `
            <div class="stat-item">
              <div>📺 YouTube</div>
              <div class="stat-value">${getValue(
                influencerData.youtubeChannel
              )}</div>
              <div>${formatNumber(influencerData.youtubeSubs)} subscribers</div>
            </div>
            `
                : ""
            }
          </div>
          
          ${
            getValue(influencerData.otherPlatforms) !== "Not provided"
              ? `
          <p style="margin-top: 15px;"><span class="label">Other Platforms:</span> ${getValue(
            influencerData.otherPlatforms
          )}</p>
          `
              : ""
          }
        </div>

        <div class="section audience-section">
          <h2>🎯 Audience & Niche</h2>
          <p><span class="label">Primary Audience Country:</span> ${getValue(
            influencerData.audienceCountry
          )}</p>
          <p><span class="label">Content Niche:</span> ${getValue(
            influencerData.niche
          )}</p>
          <p><span class="label">Previous Collaborations:</span> ${getValue(
            influencerData.collaborations,
            "None mentioned"
          )}</p>
        </div>

        <div class="section collaboration-section">
          <h2>🚁 Collaboration Details</h2>
          <p><span class="label">Preferred Destination:</span> ${getValue(
            influencerData.destination,
            "Not specified"
          )}</p>
          <p><span class="label">Available Dates:</span> ${getValue(
            influencerData.availableDates,
            "Flexible"
          )}</p>
          <p><span class="label">Proposed Deliverables:</span> ${getValue(
            influencerData.deliverables,
            "Not specified"
          )}</p>
        </div>

        <div class="section">
          <h2>💭 Reason for Collaboration</h2>
          <p>${getValue(
            influencerData.reason,
            "No specific reason provided."
          )}</p>
        </div>

        ${
          influencerData.analytics && influencerData.analytics.url
            ? `
        <div class="section">
          <h2>📈 Analytics Screenshot</h2>
          <p><a href="${influencerData.analytics.url}" target="_blank" class="platform-link">View Analytics Screenshot</a></p>
        </div>
        `
            : ""
        }

        <div style="text-align: center; margin-top: 30px;">
          <a href="mailto:${getValue(influencerData.email, "#")}" 
             style="background: #e44d26; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block; margin: 5px;">
            📧 Reply to Influencer
          </a>
          ${
            getValue(influencerData.instagramHandle) !== "Not provided"
              ? `
          <a href="https://instagram.com/${getValue(
            influencerData.instagramHandle
          ).replace("@", "")}" 
             target="_blank"
             style="background: #405de6; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block; margin: 5px;">
            📷 View Instagram
          </a>
          `
              : ""
          }
          ${
            getValue(influencerData.tiktokHandle) !== "Not provided"
              ? `
          <a href="https://tiktok.com/@${getValue(
            influencerData.tiktokHandle
          ).replace("@", "")}" 
             target="_blank"
             style="background: #000000; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block; margin: 5px;">
            🎵 View TikTok
          </a>
          `
              : ""
          }
        </div>
      </div>

      <div class="footer">
        <p>This email was automatically generated from the Solo HeliSki Influencer Application Form.</p>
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
const generateCustomerConfirmationEmail = (influencerData) => {
  const firstName = getFirstName(getValue(influencerData.fullName));
  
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
              <strong>To:</strong> ${influencerData.email || ''}
              ${influencerData.userId ? `<a href="${process.env.FRONTEND_URL || 'https://soloheliski.com'}/unsubscribe?userId=${influencerData.userId}" style="color: #174491; text-decoration: none; margin-left: 10px;">Unsubscribe</a>` : `<a href="${process.env.FRONTEND_URL || 'https://soloheliski.com'}/unsubscribe?email=${encodeURIComponent(influencerData.email || '')}" style="color: #174491; text-decoration: none; margin-left: 10px;">Unsubscribe</a>`}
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

// ✅ Function to send influencer notification email to ADMIN
const sendInfluencerNotification = async (influencerData) => {
  try {
    const mailOptions = {
      from: `Solo HeliSki Influencer Program <${
        process.env.EMAIL_USER || "noreply@solohéliski.com"
      }>`,
      to: process.env.INFLUENCER_EMAIL || "admin@solohéliski.com",
      subject: ` New Influencer Application - ${getValue(
        influencerData.fullName,
        "Unknown Influencer"
      )}`,
      html: generateInfluencerEmail(influencerData),
    };

    const result = await transporter.sendMail(mailOptions);
    console.log("✅ Influencer notification email sent successfully to admin");
    return { success: true, messageId: result.messageId };
  } catch (error) {
    console.error("❌ Failed to send influencer notification email:", error);
    return { success: false, error: error.message };
  }
};

// ✅ Function to send confirmation email to CUSTOMER
const sendCustomerConfirmationEmail = async (influencerData) => {
  try {
    const mailOptions = {
      from: `Solo HeliSki Creator Program <${
        process.env.EMAIL_USER || "noreply@solohéliski.com"
      }>`,
      to: influencerData.email,
      subject: `We've Received Your Submission — SoloHeliSki`,
      html: generateCustomerConfirmationEmail(influencerData),
    };

    const result = await transporter.sendMail(mailOptions);
    console.log("✅ Customer confirmation email sent successfully");
    return { success: true, messageId: result.messageId };
  } catch (error) {
    console.error("❌ Failed to send customer confirmation email:", error);
    return { success: false, error: error.message };
  }
};

exports.submitInfluencerApplication = async (req, res) => {
  try {
    const {
      fullName,
      email,
      phone,
      country,
      location,
      instagramHandle,
      instagramFollowers,
      tiktokHandle,
      tiktokFollowers,
      youtubeChannel,
      youtubeSubs,
      otherPlatforms,
      ageGroup,
      audienceCountry,
      niche,
      collaborations,
      destination,
      availableDates,
      deliverables,
      reason,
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

    // ✅ Ensure token is a single string
    const token =
      Array.isArray(recaptchaToken) && recaptchaToken.length > 0
        ? recaptchaToken[0]
        : recaptchaToken;

    if (!token) {
      return res.status(400).json({
        success: false,
        message: "Missing reCAPTCHA token",
      });
    }

    // ✅ reCAPTCHA Verification
    const ip = req.headers["x-forwarded-for"] || req.socket.remoteAddress;
    const recaptchaResult = await verifyRecaptcha(token, ip);

    if (!recaptchaResult.success) {
      return res.status(400).json({
        success: false,
        message: "reCAPTCHA verification failed",
        errors: recaptchaResult.errors,
      });
    }

    // ✅ Cloudinary Upload (if available)
    let analytics = {};
    if (req.file && req.file.path && req.file.filename) {
      analytics = {
        url: req.file.path,
        public_id: req.file.filename,
      };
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

    // ✅ Save to MongoDB
    const influencer = await InfluencerApplication.create({
      fullName: getValue(fullName),
      email: getValue(email),
      phone: getValue(phone),
      country: getValue(country),
      location: getValue(location),
      instagramHandle: getValue(instagramHandle),
      instagramFollowers: getValue(instagramFollowers, 0),
      tiktokHandle: getValue(tiktokHandle),
      tiktokFollowers: getValue(tiktokFollowers, 0),
      youtubeChannel: getValue(youtubeChannel),
      youtubeSubs: getValue(youtubeSubs, 0),
      otherPlatforms: getValue(otherPlatforms),
      ageGroup: getValue(ageGroup),
      audienceCountry: getValue(audienceCountry),
      niche: getValue(niche),
      collaborations: getValue(collaborations),
      destination: getValue(destination),
      availableDates: getValue(availableDates),
      deliverables: getValue(deliverables),
      analytics,
      reason: getValue(reason),
      userId: cleanedUserId,
      agreedToTerms,
      agreedToPrivacy,
      mailingNotMandatory: mailingNotMandatory || false,
    });

    // ✅ Send email notification to admin
    const adminEmailResult = await sendInfluencerNotification({
      fullName: getValue(fullName),
      email: getValue(email),
      phone: getValue(phone),
      country: getValue(country),
      location: getValue(location),
      instagramHandle: getValue(instagramHandle),
      instagramFollowers: getValue(instagramFollowers, 0),
      tiktokHandle: getValue(tiktokHandle),
      tiktokFollowers: getValue(tiktokFollowers, 0),
      youtubeChannel: getValue(youtubeChannel),
      youtubeSubs: getValue(youtubeSubs, 0),
      otherPlatforms: getValue(otherPlatforms),
      ageGroup: getValue(ageGroup),
      audienceCountry: getValue(audienceCountry),
      niche: getValue(niche),
      collaborations: getValue(collaborations),
      destination: getValue(destination),
      availableDates: getValue(availableDates),
      deliverables: getValue(deliverables),
      analytics,
      reason: getValue(reason),
    });

    if (!adminEmailResult.success) {
      console.warn(
        "⚠️ Influencer application saved but admin email notification failed:",
        adminEmailResult.error
      );
    }

    // ✅ Send confirmation email to customer only if they should receive emails
    let customerEmailResult = { success: true, message: "Email skipped per user preference" };
    if (shouldSendEmail) {
      customerEmailResult = await sendCustomerConfirmationEmail({
        fullName: getValue(fullName),
        email: getValue(email),
        userId: cleanedUserId || null,
      });
    }

    if (!customerEmailResult.success) {
      console.warn(
        "⚠️ Influencer application saved but customer confirmation email failed:",
        customerEmailResult.error
      );
    }

    res.status(201).json({
      success: true,
      message: "Influencer application submitted successfully",
      influencer,
      adminEmailSent: adminEmailResult.success,
      customerEmailSent: customerEmailResult.success,
    });
  } catch (error) {
    console.error("Error submitting influencer application:", error.message);
    res.status(500).json({
      success: false,
      message: "Server error while submitting influencer application",
    });
  }
};
