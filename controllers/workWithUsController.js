const workWithUs = require("../models/workWithUsModel");
const User = require("../models/userModel");
const verifyRecaptcha = require("../utils/verifyRecaptcha");
const transporter = require("../config/email");

// ✅ Enhanced Helper function to handle undefined/null values
const getValue = (value, defaultValue = "Not provided") => {
  if (
    value === undefined ||
    value === null ||
    value === "" ||
    value === "undefined" ||
    value === "null"
  ) {
    return defaultValue;
  }
  return String(value).trim(); // Convert to string and trim whitespace
};

// ✅ Email template function for job applications
const generateJobApplicationEmail = (jobData) => {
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
          border-left: 4px solid #174491;
        }
        .personal-section {
          border-left-color: #174491;
        }
        .position-section {
          border-left-color: #e44d26;
        }
        .employment-section {
          border-left-color: #00bf6f;
        }
        .social-section {
          border-left-color: #405de6;
        }
        .skills-section {
          border-left-color: #ff0050;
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
          margin-bottom: 20px;
        }
        .files-section {
          background: #e8f4fd;
          border-left-color: #17a2b8;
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
        .btn {
          background: #174491;
          color: white;
          padding: 12px 25px;
          text-decoration: none;
          border-radius: 5px;
          display: inline-block;
          margin: 5px;
        }
        .btn-secondary {
          background: #6c757d;
        }
        .btn-success {
          background: #28a745;
        }
      </style>
    </head>
    <body>
      <div class="header">
        <div class="logo-container">
          <img src="https://res.cloudinary.com/dbzqkc8w1/image/upload/v1762009859/logo_k5gcym.png" alt="SoloHeliSki Logo" style="max-width: 200px; height: auto; margin-bottom: 20px;">
          <p class="slogan">The world's largest platform matching solos into exclusive groups for more heli runs.</p>
        </div>
        <h1>💼 New Job Application</h1>
        <p>Solo HeliSki - Career Opportunity</p>
      </div>
      
      <div class="content">
        <div class="highlight">
          <strong>New job application received on ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}</strong>
        </div>

        <div class="section personal-section">
          <h2>👤 Personal Information</h2>
          <div class="grid-2">
            <div>
              <p><span class="label">Full Name:</span> ${getValue(
                jobData.firstName
              )} ${getValue(jobData.lastName)}</p>
              <p><span class="label">Email:</span> <a href="mailto:${getValue(
                jobData.email,
                "#"
              )}">${getValue(jobData.email)}</a></p>
              <p><span class="label">Phone:</span> <a href="tel:${getValue(
                jobData.phone,
                ""
              )}">${getValue(jobData.phone)}</a></p>
            </div>
            <div>
              <p><span class="label">Location:</span> ${getValue(
                jobData.location
              )}</p>
              <p><span class="label">Nationality:</span> ${getValue(
                jobData.nationality
              )}</p>
            </div>
          </div>
        </div>

        <div class="section position-section">
          <h2>🎯 Position Details</h2>
          <div class="grid-2">
            <div>
              <p><span class="label">Desired Position:</span> ${getValue(
                jobData.position
              )}</p>
              <p><span class="label">Department:</span> ${getValue(
                jobData.department
              )}</p>
              <p><span class="label">Experience:</span> ${getValue(
                jobData.experience
              )}</p>
            </div>
            <div>
              <p><span class="label">Salary Expectation:</span> ${getValue(
                jobData.salary
              )}</p>
              <p><span class="label">Start Date:</span> ${getValue(
                jobData.startDate,
                "Flexible"
              )}</p>
            </div>
          </div>
        </div>

        <div class="section employment-section">
          <h2>💼 Employment Details</h2>
          <div class="grid-2">
            <div>
              <p><span class="label">Employment Status:</span> ${getValue(
                jobData.employmentStatus
              )}</p>
              <p><span class="label">Work Authorization:</span> ${getValue(
                jobData.authorization
              )}</p>
            </div>
            <div>
              <p><span class="label">Willing to Relocate:</span> ${getValue(
                jobData.relocate
              )}</p>
            </div>
          </div>
        </div>

        <div class="section social-section">
          <h2>🌐 Social & Portfolio</h2>
          <div class="grid-2">
            ${
              getValue(jobData.linkedin) !== "Not provided"
                ? `
            <div>
              <p><span class="label">LinkedIn:</span> <a href="${getValue(
                jobData.linkedin
              )}" target="_blank">View Profile</a></p>
            </div>
            `
                : ""
            }
            ${
              getValue(jobData.portfolio) !== "Not provided"
                ? `
            <div>
              <p><span class="label">Portfolio:</span> <a href="${getValue(
                jobData.portfolio
              )}" target="_blank">View Portfolio</a></p>
            </div>
            `
                : ""
            }
          </div>
          ${
            getValue(jobData.instagram) !== "Not provided" ||
            getValue(jobData.twitter) !== "Not provided"
              ? `
          <div style="margin-top: 10px;">
            ${
              getValue(jobData.instagram) !== "Not provided"
                ? `<span class="badge">Instagram: ${getValue(
                    jobData.instagram
                  )}</span>`
                : ""
            }
            ${
              getValue(jobData.twitter) !== "Not provided"
                ? `<span class="badge">Twitter: ${getValue(
                    jobData.twitter
                  )}</span>`
                : ""
            }
          </div>
          `
              : ""
          }
        </div>

        <div class="section skills-section">
          <h2>🛠️ Skills & Languages</h2>
          ${
            getValue(jobData.skills) !== "Not provided"
              ? `
          <p><span class="label">Skills:</span> ${getValue(jobData.skills)}</p>
          `
              : ""
          }
          ${
            getValue(jobData.languages) !== "Not provided"
              ? `
          <p><span class="label">Languages:</span> ${getValue(
            jobData.languages
          )}</p>
          `
              : ""
          }
        </div>

        <div class="section">
          <h2>💭 Motivation & Additional Info</h2>
          <p><span class="label">Motivation:</span></p>
          <p>${getValue(jobData.motivation, "No motivation provided.")}</p>
          ${
            getValue(jobData.additionalInfo) !== "Not provided"
              ? `
          <p><span class="label">Additional Information:</span></p>
          <p>${getValue(jobData.additionalInfo)}</p>
          `
              : ""
          }
        </div>

        ${
          jobData.resume || jobData.coverLetter
            ? `
        <div class="section files-section">
          <h2>📎 Attached Files</h2>
          <div class="grid-2">
            ${
              jobData.resume
                ? `
            <div>
              <p><span class="label">Resume:</span> <a href="${jobData.resume.url}" target="_blank">Download Resume</a></p>
            </div>
            `
                : ""
            }
            ${
              jobData.coverLetter
                ? `
            <div>
              <p><span class="label">Cover Letter:</span> <a href="${jobData.coverLetter.url}" target="_blank">Download Cover Letter</a></p>
            </div>
            `
                : ""
            }
          </div>
        </div>
        `
            : ""
        }

        <div style="text-align: center; margin-top: 30px;">
          <a href="mailto:${getValue(jobData.email, "#")}" class="btn">
            📧 Reply to Applicant
          </a>
          ${
            getValue(jobData.linkedin) !== "Not provided"
              ? `
          <a href="${getValue(
            jobData.linkedin
          )}" target="_blank" class="btn btn-secondary">
            💼 View LinkedIn
          </a>
          `
              : ""
          }
          ${
            getValue(jobData.portfolio) !== "Not provided"
              ? `
          <a href="${getValue(
            jobData.portfolio
          )}" target="_blank" class="btn btn-success">
            🎨 View Portfolio
          </a>
          `
              : ""
          }
        </div>
      </div>

      <div class="footer">
        <p>This email was automatically generated from the Solo HeliSki Job Application Form.</p>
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
const generateCustomerJobConfirmationEmail = (jobData) => {
  const firstName = getFirstName(getValue(jobData.firstName));
  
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
              <strong>To:</strong> ${jobData.email || ''}
              ${jobData.userId ? `<a href="${process.env.FRONTEND_URL || 'https://soloheliski.com'}/unsubscribe?userId=${jobData.userId}" style="color: #174491; text-decoration: none; margin-left: 10px;">Unsubscribe</a>` : `<a href="${process.env.FRONTEND_URL || 'https://soloheliski.com'}/unsubscribe?email=${encodeURIComponent(jobData.email || '')}" style="color: #174491; text-decoration: none; margin-left: 10px;">Unsubscribe</a>`}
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

// ✅ Function to send job application notification email to ADMIN
const sendJobApplicationNotification = async (jobData) => {
  try {
    const mailOptions = {
      from: `Solo HeliSki Careers <${
        process.env.EMAIL_USER || "noreply@solohéliski.com"
      }>`,
      to: process.env.WORK_WITH_US_EMAIL || "careers@solohéliski.com",
      subject: `💼 New Job Application - ${getValue(
        jobData.firstName
      )} ${getValue(jobData.lastName)} for ${getValue(jobData.position)}`,
      html: generateJobApplicationEmail(jobData),
    };

    const result = await transporter.sendMail(mailOptions);
    console.log("✅ Job application notification email sent successfully to admin");
    return { success: true, messageId: result.messageId };
  } catch (error) {
    console.error(
      "❌ Failed to send job application notification email:",
      error
    );
    return { success: false, error: error.message };
  }
};

// ✅ Function to send confirmation email to CUSTOMER
const sendCustomerJobConfirmationEmail = async (jobData) => {
  try {
    const mailOptions = {
      from: `Solo HeliSki Careers <${
        process.env.EMAIL_USER || "noreply@solohéliski.com"
      }>`,
      to: jobData.email,
      subject: `We've Received Your Submission — SoloHeliSki`,
      html: generateCustomerJobConfirmationEmail(jobData),
    };

    const result = await transporter.sendMail(mailOptions);
    console.log("✅ Customer confirmation email sent successfully");
    return { success: true, messageId: result.messageId };
  } catch (error) {
    console.error("❌ Failed to send customer confirmation email:", error);
    return { success: false, error: error.message };
  }
};
exports.submitJobApplication = async (req, res) => {
  console.log("Application submission");
  try {
    const {
      firstName,
      lastName,
      email,
      phone,
      location,
      nationality,
      position,
      department,
      experience,
      employmentStatus,
      startDate,
      salary,
      authorization,
      relocate,
      linkedin,
      instagram,
      twitter,
      portfolio,
      languages,
      skills,
      motivation,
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

    // ✅ Handle uploaded files
    let resume = null;
    let coverLetter = null;

    if (req.files?.resume?.[0]) {
      resume = {
        url: req.files.resume[0].path,
        public_id: req.files.resume[0].filename,
      };
    }

    if (req.files?.coverLetter?.[0]) {
      coverLetter = {
        url: req.files.coverLetter[0].path,
        public_id: req.files.coverLetter[0].filename,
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

    // ✅ Save data to DB
    const jobApp = await workWithUs.create({
      firstName: getValue(firstName),
      lastName: getValue(lastName),
      email: getValue(email),
      phone: getValue(phone),
      location: getValue(location),
      nationality: getValue(nationality),
      position: getValue(position),
      department: getValue(department),
      experience: getValue(experience),
      employmentStatus: getValue(employmentStatus),
      startDate: getValue(startDate),
      salary: getValue(salary),
      authorization: getValue(authorization),
      relocate: getValue(relocate),
      linkedin: getValue(linkedin),
      instagram: getValue(instagram),
      twitter: getValue(twitter),
      portfolio: getValue(portfolio),
      languages: getValue(languages),
      skills: getValue(skills),
      motivation: getValue(motivation),
      additionalInfo: getValue(additionalInfo),
      resume,
      coverLetter,
      userId: cleanedUserId,
      agreedToTerms,
      agreedToPrivacy,
      mailingNotMandatory: mailingNotMandatory || false,
    });

    // ✅ Send email notification to admin
    const adminEmailResult = await sendJobApplicationNotification({
      firstName: getValue(firstName),
      lastName: getValue(lastName),
      email: getValue(email),
      phone: getValue(phone),
      location: getValue(location),
      nationality: getValue(nationality),
      position: getValue(position),
      department: getValue(department),
      experience: getValue(experience),
      employmentStatus: getValue(employmentStatus),
      startDate: getValue(startDate),
      salary: getValue(salary),
      authorization: getValue(authorization),
      relocate: getValue(relocate),
      linkedin: getValue(linkedin),
      instagram: getValue(instagram),
      twitter: getValue(twitter),
      portfolio: getValue(portfolio),
      languages: getValue(languages),
      skills: getValue(skills),
      motivation: getValue(motivation),
      additionalInfo: getValue(additionalInfo),
      resume,
      coverLetter,
    });

    if (!adminEmailResult.success) {
      console.warn(
        "⚠️ Job application saved but admin email notification failed:",
        adminEmailResult.error
      );
    }

    // ✅ Send confirmation email to customer only if they should receive emails
    let customerEmailResult = { success: true, message: "Email skipped per user preference" };
    if (shouldSendEmail) {
      customerEmailResult = await sendCustomerJobConfirmationEmail({
        firstName: getValue(firstName),
        lastName: getValue(lastName),
        email: getValue(email),
        position: getValue(position),
        userId: cleanedUserId || null,
      });
    }

    if (!customerEmailResult.success) {
      console.warn(
        "⚠️ Job application saved but customer confirmation email failed:",
        customerEmailResult.error
      );
    }

    res.status(201).json({
      success: true,
      message: "Job application submitted successfully!",
      jobApp,
      adminEmailSent: adminEmailResult.success,
      customerEmailSent: customerEmailResult.success,
    });
  } catch (error) {
    console.error("Error submitting job application:", error);
    res.status(500).json({
      success: false,
      message: "Server error while submitting job application",
    });
  }
};
