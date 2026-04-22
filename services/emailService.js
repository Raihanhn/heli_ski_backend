// services/emailService.js
const transporter = require("../config/email");
const { generateApplicationEmail } = require("../utils/emailTemplates");

// ✅ Function to send application notification email
const sendApplicationNotification = async (applicationData) => {
  try {
    const mailOptions = {
      from: `Solo HeliSki Subscribe Form <${
        process.env.EMAIL_USER || "noreply@solohéliski.com"
      }>`,
      to: process.env.BOOKING_EMAIL,
      subject: `🚁 New Heliski Application - ${applicationData.firstName} ${applicationData.lastName}`,
      html: generateApplicationEmail(applicationData),
    };

    const result = await transporter.sendMail(mailOptions);
    console.log("✅ Application notification email sent successfully");
    return { success: true, messageId: result.messageId };
  } catch (error) {
    console.error("❌ Failed to send application notification email:", error);
    return { success: false, error: error.message };
  }
};

module.exports = {
  sendApplicationNotification,
};
