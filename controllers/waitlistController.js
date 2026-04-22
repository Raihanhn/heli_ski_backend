const Waitlist = require("../models/waitlistModel");
const Trip = require("../models/tripModel");
const User = require("../models/userModel");
const verifyRecaptcha = require("../utils/verifyRecaptcha");
const transporter = require("../config/email");

// ✅ Email template function for waitlist notifications
const generateWaitlistEmail = (waitlistData, tripData, weekData) => {
  const formatSkill = (skill) => {
    const skills = {
      beginner: "Beginner",
      intermediate: "Intermediate",
      advanced: "Advanced",
      expert: "Expert",
    };
    return skills[skill] || skill;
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
          border-left: 4px solid #f59e0b;
        }
        .personal-section {
          border-left-color: #f59e0b;
        }
        .trip-section {
          border-left-color: #10b981;
        }
        .preferences-section {
          border-left-color: #8b5cf6;
        }
        .label {
          font-weight: bold;
          color: #f59e0b;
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
          background-color: #fef3c7;
          padding: 15px;
          border-radius: 5px;
          border-left: 4px solid #f59e0b;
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
          padding: 4px 12px;
          border-radius: 20px;
          border: 1px solid #dee2e6;
          margin: 2px;
          font-size: 0.9em;
        }
        .flexibility-badge {
          background: #dcfce7;
          border-color: #10b981;
          color: #065f46;
        }
        .priority-badge {
          background: #fef3c7;
          border-color: #f59e0b;
          color: #92400e;
        }
      </style>
    </head>
    <body>
      <div class="header">
        <div class="logo-container">
          <img src="https://res.cloudinary.com/dbzqkc8w1/image/upload/v1762009859/logo_k5gcym.png" alt="SoloHeliSki Logo" style="max-width: 200px; height: auto; margin-bottom: 20px;">
          <p class="slogan">The world's largest platform matching solos into exclusive groups for more heli runs.</p>
        </div>
        <h1>⏰ New Waitlist Signup</h1>
        <p>Solo HeliSki - Adventure Waitlist Notification</p>
      </div>
      
      <div class="content">
        <div class="highlight">
          <strong>New waitlist signup received on ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}</strong>
          <br>
          <span>Waitlist ID: ${waitlistData._id}</span>
        </div>

        <div class="section personal-section">
          <h2>👤 Customer Information</h2>
          <div class="grid-2">
            <div>
              <p><span class="label">Full Name:</span> ${
                waitlistData.firstName
              } ${waitlistData.lastName}</p>
              <p><span class="label">Email:</span> <a href="mailto:${
                waitlistData.email
              }">${waitlistData.email}</a></p>
              <p><span class="label">Phone:</span> <a href="tel:${
                waitlistData.phone || "Not provided"
              }">${waitlistData.phone || "Not provided"}</a></p>
            </div>
            <div>
              <p><span class="label">Country:</span> ${
                waitlistData.country || "Not provided"
              }</p>
              <p><span class="label">IP Address:</span> ${
                waitlistData.ipAddress || "Not captured"
              }</p>
              <p><span class="label">WhatsApp:</span> ${
                waitlistData.whatsapp ? "Yes" : "No"
              }</p>
              <p><span class="label">Gender:</span> ${
                waitlistData.gender || "Not specified"
              }</p>
              <p><span class="label">Age:</span> ${
                waitlistData.age || "Not specified"
              }</p>
              <p><span class="label">Mailing List:</span> ${
                waitlistData.agreeToMailingList ? "Yes" : "No"
              }</p>
            </div>
          </div>
        </div>

        <div class="section trip-section">
          <h2>🎯 Trip Details</h2>
          <div class="grid-2">
            <div>
              <p><span class="label">Destination:</span> ${
                tripData.destination
              }</p>
              <p><span class="label">Location:</span> ${tripData.location}</p>
              ${
                weekData
                  ? `
                <p><span class="label">Selected Week:</span> ${
                  weekData.weekName || "Not specified"
                }</p>
                <p><span class="label">Week Dates:</span> ${
                  weekData.dates?.[0]
                    ? new Date(weekData.dates[0]).toLocaleDateString()
                    : "N/A"
                } - ${
                      weekData.dates?.[1]
                        ? new Date(weekData.dates[1]).toLocaleDateString()
                        : "N/A"
                    }</p>
              `
                  : `
                <p><span class="label">Week:</span> <span class="badge priority-badge">Any Available Week</span></p>
              `
              }
            </div>
            <div>
              <p><span class="label">Group Size:</span> ${
                waitlistData.groupSize || "Not specified"
              }</p>
              <p><span class="label">Sport:</span> ${
                waitlistData.sport || "Not specified"
              }</p>
              <p><span class="label">Skill Level:</span> ${formatSkill(
                waitlistData.skill
              )}</p>
            </div>
          </div>
        </div>

        <div class="section preferences-section">
          <h2>🎪 Flexibility & Preferences</h2>
          <div class="grid-2">
            <div>
              <p><span class="label">Flexible Dates:</span> 
                <span class="badge ${
                  waitlistData.flexibleDates ? "flexibility-badge" : ""
                }">
                  ${waitlistData.flexibleDates ? "Yes" : "No"}
                </span>
              </p>
              <p><span class="label">Flexible Destination:</span> 
                <span class="badge ${
                  waitlistData.flexibleDestination ? "flexibility-badge" : ""
                }">
                  ${waitlistData.flexibleDestination ? "Yes" : "No"}
                </span>
              </p>
            </div>
            <div>
              ${
                waitlistData.flexibleDates || waitlistData.flexibleDestination
                  ? `
                <p><span class="label priority-badge">🎯 High Priority Lead</span></p>
                <p style="font-size: 0.9em; color: #666;">This customer is flexible and may be easier to accommodate!</p>
              `
                  : `
                <p><span class="label">Specific Preferences</span></p>
                <p style="font-size: 0.9em; color: #666;">Customer has specific date/destination requirements.</p>
              `
              }
            </div>
          </div>

          ${
            waitlistData.comments
              ? `
            <div style="margin-top: 15px; padding-top: 15px; border-top: 1px solid #e5e7eb;">
              <p><span class="label">Additional Comments:</span></p>
              <p style="background: #f8f9fa; padding: 10px; border-radius: 5px; margin: 5px 0;">${waitlistData.comments}</p>
            </div>
          `
              : ""
          }
        </div>

        <div style="text-align: center; margin-top: 30px;">
          <a href="mailto:${waitlistData.email}" 
             style="background: #f59e0b; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block; margin: 5px;">
            📧 Contact Customer
          </a>
          <a href="tel:${waitlistData.phone || "#"}" 
             style="background: #10b981; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block; margin: 5px;">
            📞 Call Customer
          </a>
          <a href="${process.env.ADMIN_URL || "#"}/waitlist" 
             style="background: #8b5cf6; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block; margin: 5px;">
            📋 View in Waitlist
          </a>
        </div>
      </div>

      <div class="footer">
        <p>This email was automatically generated from the Solo HeliSki Waitlist System.</p>
        <p>© ${new Date().getFullYear()} Solo HeliSki. All rights reserved.</p>
      </div>
    </body>
    </html>
  `;
};

// ✅ Helper function to format trip dates
const formatTripDate = (weekData) => {
  if (!weekData?.dates || weekData.dates.length === 0) {
    return 'your preferred dates';
  }
  if (weekData.dates.length === 1) {
    return new Date(weekData.dates[0]).toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric' 
    });
  }
  if (weekData.dates.length === 2) {
    const startDate = new Date(weekData.dates[0]).toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric' 
    });
    const endDate = new Date(weekData.dates[1]).toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric' 
    });
    return `${startDate} - ${endDate}`;
  }
  return 'your preferred dates';
};

// ✅ Email template function for user confirmation
const generateUserConfirmationEmail = (waitlistData, tripData, weekData) => {
  const tripName = tripData.destination || 'this trip';
  const tripDate = formatTripDate(weekData);
  const tripsUrl = `${process.env.FRONTEND_URL || 'https://soloheliski.com'}/trips`;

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
          color: #ffffff !important;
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
              You're on the joint waiting list for <strong>${tripName}</strong> on <strong>${tripDate}</strong>.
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

// ✅ Function to send user confirmation email
const sendUserConfirmationEmail = async (waitlistData, tripData, weekData) => {
  try {
    // Format trip name and date for subject
    const tripName = tripData.destination || 'this trip';
    let tripDate = 'your preferred dates';
    if (weekData?.dates && weekData.dates.length > 0) {
      if (weekData.dates.length === 1) {
        tripDate = new Date(weekData.dates[0]).toLocaleDateString('en-US', { 
          month: 'short', 
          day: 'numeric', 
          year: 'numeric' 
        });
      } else if (weekData.dates.length === 2) {
        const startDate = new Date(weekData.dates[0]).toLocaleDateString('en-US', { 
          month: 'short', 
          day: 'numeric' 
        });
        const endDate = new Date(weekData.dates[1]).toLocaleDateString('en-US', { 
          month: 'short', 
          day: 'numeric', 
          year: 'numeric' 
        });
        tripDate = `${startDate} - ${endDate}`;
      }
    }
    
    const subject = `You've joined the SoloHeliSki Waiting List for ${tripName}${weekData?.dates ? ` — ${tripDate}` : ''}`;

    const mailOptions = {
      from: `Solo HeliSki <${
        process.env.EMAIL_USER || "noreply@soloheliski.com"
      }>`,
      to: waitlistData.email,
      subject: subject,
      html: generateUserConfirmationEmail(waitlistData, tripData, weekData),
    };

    const result = await transporter.sendMail(mailOptions);
    console.log("✅ User confirmation email sent successfully");
    return { success: true, messageId: result.messageId };
  } catch (error) {
    console.error("❌ Failed to send user confirmation email:", error);
    return { success: false, error: error.message };
  }
};

// ✅ Function to send waitlist notification email
const sendWaitlistNotification = async (waitlistData, tripData, weekData) => {
  try {
    const mailOptions = {
      from: `Solo HeliSki Waitlist <${
        process.env.EMAIL_USER || "noreply@soloheliski.com"
      }>`,
      to: process.env.BOOKING_EMAIL || "waitlist@soloheliski.com",
      subject: `⏰ New Waitlist - ${tripData.destination} - ${waitlistData.firstName} ${waitlistData.lastName}`,
      html: generateWaitlistEmail(waitlistData, tripData, weekData),
    };

    const result = await transporter.sendMail(mailOptions);
    console.log("✅ Waitlist notification email sent successfully");
    return { success: true, messageId: result.messageId };
  } catch (error) {
    console.error("❌ Failed to send waitlist notification email:", error);
    return { success: false, error: error.message };
  }
};

const addToWaitlist = async (req, res) => {
  try {
    const {
      tripId,
      weekId,
      firstName,
      lastName,
      country,
      email,
      phone,
      whatsapp,
      gender,
      age,
      sport,
      skill,
      groupSize,
      flexibleDates,
      flexibleDestination,
      comments,
      agreedToTerms,
      agreedToPrivacy,
      agreeToMailingList,
      recaptchaToken,
      userId,
    } = req.body;

    const ip = req.headers["x-forwarded-for"] || req.socket.remoteAddress;
    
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

    console.log("🔍 Debug - userId:", userId, "cleanedUserId:", cleanedUserId, "agreeToMailingList:", agreeToMailingList);

    // ✅ Check if user should receive email
    let shouldSendEmail = true;
    if (cleanedUserId) {
      // If userId is present, check user's emailNotification preference
      
      // If user checked "I agree to joining the mailing list", update emailNotification to true
      if (agreeToMailingList === true || agreeToMailingList === "true") {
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
      // If userId is not present, check agreeToMailingList checkbox
      // agreeToMailingList = true (checked "I agree to joining the mailing list") = wants emails
      // agreeToMailingList = false (unchecked) = doesn't want emails
      if (agreeToMailingList === false || agreeToMailingList === undefined) {
        shouldSendEmail = false;
      }
    }

    // check if trip exists
    const trip = await Trip.findById(tripId);
    if (!trip) {
      return res.status(404).json({ message: "Trip not found" });
    }

    let week = null;

    // only check for week if weekId is provided
    if (weekId) {
      week = trip.weeks.id(weekId);
      if (!week) {
        return res.status(404).json({ message: "Week not found" });
      }
    }

    // create waitlist entry
    const waitlistEntry = new Waitlist({
      trip: tripId,
      week: weekId || null, // allow null if no week
      firstName,
      lastName,
      country,
      email,
      phone,
      whatsapp,
      gender,
      age,
      sport,
      skill,
      groupSize,
      flexibleDates,
      flexibleDestination,
      comments,
      agreedToTerms,
      agreedToPrivacy,
      agreeToMailingList: agreeToMailingList || false,
      user: cleanedUserId,
      ipAddress: ip, // Store the captured IP address
    });

    await waitlistEntry.save();

    // ✅ Send email notification to admin
    const adminEmailResult = await sendWaitlistNotification(
      waitlistEntry.toObject(),
      trip.toObject(),
      week ? week.toObject() : null
    );

    // ✅ Send confirmation email to user only if they should receive emails
    let userEmailResult = { success: true, message: "Email skipped per user preference" };
    if (shouldSendEmail) {
      userEmailResult = await sendUserConfirmationEmail(
        { ...waitlistEntry.toObject(), userId: cleanedUserId || null },
        trip.toObject(),
        week ? week.toObject() : null
      );
    }

    if (!adminEmailResult.success) {
      console.warn(
        "⚠️ Waitlist saved but admin email notification failed:",
        adminEmailResult.error
      );
    }

    if (!userEmailResult.success) {
      console.warn(
        "⚠️ Waitlist saved but user confirmation email failed:",
        userEmailResult.error
      );
    }

    res.status(201).json({
      success: true,
      message: "Successfully added to waitlist",
      waitlist: waitlistEntry,
      adminEmailSent: adminEmailResult.success,
      userEmailSent: userEmailResult.success,
    });
  } catch (error) {
    console.error("Add to waitlist error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

const getWaitlist = async (req, res) => {
  try {
    const waitlist = await Waitlist.find()
      .populate("trip", "destination location")
      .lean();

    res.status(201).json({ success: true, waitlist });
  } catch (error) {
    console.error("Get waitlist error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

module.exports = {
  addToWaitlist,
  getWaitlist,
};
