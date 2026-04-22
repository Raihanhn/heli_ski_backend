const User = require("../models/userModel");
const transporter = require("../config/email");
const verifyRecaptcha = require("../utils/verifyRecaptcha");

const sendContactEmail = async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      subject,
      message,
      country,
      recaptchaToken,
      agreedToTerms,
      agreedToPrivacyPolicy,
      mailingNotMandatory,
      userId,
    } = req.body;

    // Validate required fields
    if (!name || !email || !subject || !message) {
      return res.status(400).json({
        success: false,
        message: "Name, email, subject, and message are required fields",
      });
    }

    // ✅ Validate Terms & Conditions agreement
    if (!agreedToTerms) {
      return res.status(400).json({
        success: false,
        message: "You must agree to the Terms & Conditions to proceed",
      });
    }

    // ✅ Validate Privacy Policy agreement
    if (!agreedToPrivacyPolicy) {
      return res.status(400).json({
        success: false,
        message: "You must agree to the Privacy Policy to proceed",
      });
    }

    // Validate reCAPTCHA
    if (!recaptchaToken) {
      return res.status(400).json({
        success: false,
        message: "reCAPTCHA token is required",
      });
    }

    const recaptchaResult = await verifyRecaptcha(
      recaptchaToken,
      req.ip || req.connection.remoteAddress
    );

    if (!recaptchaResult.success) {
      return res.status(403).json({
        success: false,
        message: "reCAPTCHA verification failed. Please try again.",
        errors: recaptchaResult.errors,
      });
    }

    // ✅ Handle userId - set to null if invalid
    let cleanedUserId = null;
    if (
      userId &&
      userId !== "null" &&
      userId !== "undefined" &&
      userId !== "" &&
      userId !== "Not provided"
    ) {
      cleanedUserId = userId;
    }

    console.log(
      "🔍 Debug - userId:",
      userId,
      "cleanedUserId:",
      cleanedUserId,
      "mailingNotMandatory:",
      mailingNotMandatory
    );

    // ✅ Check if user should receive email
    let shouldSendEmail = true;
    if (cleanedUserId) {
      // If userId is present, check user's emailNotification preference

      // If user checked "I agree to joining the mailing list", update emailNotification to true
      if (mailingNotMandatory === true || mailingNotMandatory === "true") {
        console.log(
          "🔔 User checked mailing list checkbox, updating emailNotification to true for userId:",
          cleanedUserId
        );
        const updatedUser = await User.findByIdAndUpdate(
          cleanedUserId,
          { emailNotification: true },
          { new: true, runValidators: true }
        );

        if (!updatedUser) {
          console.error("❌ User not found for userId:", cleanedUserId);
        } else {
          console.log(
            "✅ Updated emailNotification to true for user:",
            cleanedUserId,
            "Current value:",
            updatedUser.emailNotification
          );
        }
      }

      // Check updated emailNotification preference
      const user = await User.findById(cleanedUserId);
      if (!user) {
        console.error(
          "❌ User not found after update for userId:",
          cleanedUserId
        );
        shouldSendEmail = false;
      } else {
        console.log(
          "📧 Current emailNotification value for user:",
          cleanedUserId,
          "is:",
          user.emailNotification
        );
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

    const mailOptions = {
      from: `Solo HeliSki Contact Form <${
        process.env.SENDER_EMAIL || "noreply@solohéliski.com"
      }>`,
      replyTo: email,
      to: process.env.RECEIVER_EMAIL,
      subject: `New Contact Form Submission: ${subject}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; border: 1px solid #e0e0e0; border-radius: 8px; overflow: hidden;">
          <div style="background: #174491; color: #fff; padding: 16px; text-align: center; font-size: 20px; font-weight: bold;">
            <div style="margin-bottom: 20px;">
              <img src="https://res.cloudinary.com/dbzqkc8w1/image/upload/v1762009859/logo_k5gcym.png" alt="SoloHeliSki Logo" style="max-width: 200px; height: auto; margin-bottom: 20px;">
            </div>
            New Contact Form Submission
          </div>
          <div style="padding: 20px; color: #333;">
            <p><strong>Name:</strong> ${name}</p>
            <p><strong>Email:</strong> ${email}</p>
            <p><strong>Phone:</strong> ${phone || "N/A"}</p>
            <p><strong>Country:</strong> ${country || "N/A"}</p>
            <hr style="border: none; border-top: 1px solid #ddd; margin: 20px 0;" />
            <p><strong>Subject:</strong> ${subject}</p>
            <p><strong>Message:</strong></p>
            <p style="white-space: pre-line; background: #f9f9f9; padding: 15px; border-radius: 5px; border-left: 4px solid #174491;">${message}</p>
          </div>
          <div style="background: #f9f9f9; color: #777; text-align: center; font-size: 12px; padding: 10px;">
            This message was sent from your website contact form at ${new Date().toLocaleString()}.<br>
            reCAPTCHA verified: ✅
          </div>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);

    // ✅ Helper function to get first name
    const getFirstName = (fullName) => {
      if (!fullName) return "";
      return fullName.trim().split(/\s+/)[0];
    };

    // ✅ Helper function to get short subject
    const getShortSubject = (fullSubject) => {
      if (!fullSubject) return "your inquiry";
      const words = fullSubject.split(" ");
      if (words.length <= 3) return fullSubject;
      return words.slice(0, 3).join(" ") + "...";
    };

    // ✅ Send confirmation email to customer only if they should receive emails
    let userConfirmationMail = null;
    if (shouldSendEmail) {
      try {
        const firstName = getFirstName(name);
        const subjectShort = getShortSubject(subject);

        userConfirmationMail = {
          from: `Solo HeliSki <${
            process.env.SENDER_EMAIL || "noreply@solohéliski.com"
          }>`,
          to: email,
          subject: "We've Received Your Message",
          html: `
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
                overflow: hidden;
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
                color: inherit; /* Keep same color as text */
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
                    <strong>To:</strong> ${email || ""}
                    ${
                      cleanedUserId
                        ? `<a href="${
                            process.env.FRONTEND_URL ||
                            "https://soloheliski.com"
                          }/unsubscribe?userId=${cleanedUserId}" style="color: #174491; text-decoration: none; margin-left: 10px;">Unsubscribe</a>`
                        : `<a href="${
                            process.env.FRONTEND_URL ||
                            "https://soloheliski.com"
                          }/unsubscribe?email=${encodeURIComponent(
                            email || ""
                          )}" style="color: #174491; text-decoration: none; margin-left: 10px;">Unsubscribe</a>`
                    }
                  </div>
                </div>
                <div class="greeting">
                  Hi ${firstName || "there"},
                </div>

                <div class="main-message">
                  <p>
                    Thanks for contacting SoloHeliSki about <strong>${subjectShort}</strong>. We've got your note and will reply soon.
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
        `,
        };

        await transporter.sendMail(userConfirmationMail);
        console.log("✅ Customer confirmation email sent successfully");
      } catch (confirmationError) {
        console.error(
          "❌ Failed to send confirmation email to user:",
          confirmationError
        );
        // Don't return error to user if confirmation email fails
      }
    } else {
      console.log("📧 Email skipped per user preference");
    }

    res.json({
      success: true,
      message:
        "Message sent successfully! You should receive a confirmation email shortly.",
    });
  } catch (error) {
    console.error("Email error:", error);

    if (error.response?.data?.success === false) {
      return res.status(403).json({
        success: false,
        message: "Security verification failed. Please try again.",
      });
    }

    res.status(500).json({
      success: false,
      message: "Failed to send email. Please try again later.",
    });
  }
};

module.exports = { sendContactEmail };
