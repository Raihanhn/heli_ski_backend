const Registration = require("../models/registrationModel");
const User = require("../models/userModel");
const Booking = require("../models/bookingModel");
const Deal_Booking = require("../models/dealBookingModel");
const Trip = require("../models/tripModel");
const Deal = require("../models/dealModel");
const Subscribe = require("../models/subscribeModel");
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

// ✅ Email template function for booking form submission
const generateRegistrationConfirmationEmail = (registrationData, userData) => {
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
        .details-box strong {
          color: #232422;
          display: inline-block;
          min-width: 120px;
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
              Thank you for submitting your registration form. We've successfully received all your information, which is essential for your heli skiing adventure.
            </p>
            
            <p style="margin-top: 20px;">
              This information has been securely stored and will be used to ensure your safety and well-being during your trip. Our team will review your details and may contact you if we need any additional information.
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

// ✅ Email template function for ADMIN notification
const generateAdminRegistrationEmail = (registrationData, userData) => {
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
        <h1>📋 New Booking Form Submission</h1>
        <p>Solo HeliSki - Health & Physical Information</p>
      </div>
      
      <div class="content">
        <div class="highlight">
          <strong>New booking form received on ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}</strong>
          <br>
          <span>Registration ID: ${registrationData._id}</span>
        </div>

        <div class="section">
          <h2>👤 User Information</h2>
          <p><span class="label">First Name:</span> ${
            registrationData.firstName || userData?.firstName || "Not provided"
          }</p>
          <p><span class="label">Last Name:</span> ${
            registrationData.lastName || userData?.lastName || "Not provided"
          }</p>
          <p><span class="label">Email:</span> <a href="mailto:${
            registrationData.email || userData?.email || "#"
          }">${
    registrationData.email || userData?.email || "Not provided"
  }</a></p>
          <p><span class="label">Phone:</span> <a href="tel:${
            registrationData.phone || userData?.phone || ""
          }">${
    registrationData.phone || userData?.phone || "Not provided"
  }</a></p>
          <p><span class="label">User ID:</span> ${
            registrationData.userId || "Guest (No User ID)"
          }</p>
        </div>

        <div class="section">
          <h2>📏 Physical Information</h2>
          <p><span class="label">Weight:</span> ${
            registrationData.weight
          } kg</p>
          <p><span class="label">Height:</span> ${
            registrationData.height
          } cm</p>
        </div>

        <div class="section">
          <h2>🏥 Health Information</h2>
          <p><span class="label">Health Details:</span></p>
          <p style="background: #f8f9fa; padding: 15px; border-radius: 5px; margin: 10px 0;">${
            registrationData.health
          }</p>
        </div>

        <div class="section">
          <h2>⚠️ Allergies</h2>
          <p><span class="label">Allergies:</span></p>
          <p style="background: #f8f9fa; padding: 15px; border-radius: 5px; margin: 10px 0;">${
            registrationData.allergies
          }</p>
        </div>

        ${
          registrationData.bookingId
            ? `<div class="section">
          <h2>🎫 Associated Booking</h2>
          <p><span class="label">Booking ID:</span> ${registrationData.bookingId}</p>
          <p><span class="label">Type:</span> ${registrationData.type}</p>
        </div>`
            : ""
        }

        ${
          registrationData.subscribeId
            ? `<div class="section">
          <h2>📅 Associated Subscription</h2>
          <p><span class="label">Subscription ID:</span> ${registrationData.subscribeId}</p>
          <p><span class="label">Type:</span> ${registrationData.type}</p>
        </div>`
            : ""
        }

        <div style="text-align: center; margin-top: 30px;">
          ${
            userData?.email
              ? `<a href="mailto:${userData.email}" 
             style="background: #DC9125; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block; margin: 5px;">
            📧 Contact User
          </a>`
              : ""
          }
          <a href="${process.env.ADMIN_URL || "#"}/registrations" 
             style="background: #232422; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block; margin: 5px;">
            📊 View in Admin
          </a>
        </div>
      </div>

      <div class="footer">
        <p>This email was automatically generated from the Solo HeliSki Booking Form System.</p>
        <p>© ${new Date().getFullYear()} Solo HeliSki. All rights reserved.</p>
      </div>
    </body>
    </html>
  `;
};


const sendCustomerRegistrationConfirmation = async (
  registrationData,
  userData
) => {
  try {
    if (!userData?.email) {
      console.warn("⚠️ No customer email found, skipping confirmation email");
      return { success: false, error: "No customer email found" };
    }

    const mailOptions = {
      from: `Solo HeliSki <${
        process.env.EMAIL_USER || "noreply@solohéliski.com"
      }>`,
      to: userData.email,
      subject: `Booking Form Received - SoloHeliSki`,
      html: generateRegistrationConfirmationEmail(registrationData, userData),
    };

    const result = await transporter.sendMail(mailOptions);
    console.log(
      "✅ Customer registration confirmation email sent successfully"
    );
    return { success: true, messageId: result.messageId };
  } catch (error) {
    console.error(
      "❌ Failed to send customer registration confirmation email:",
      error
    );
    return { success: false, error: error.message };
  }
};


const sendAdminRegistrationNotification = async (
  registrationData,
  userData
) => {
  try {
    const mailOptions = {
      from: `Solo HeliSki Booking Form <${
        process.env.EMAIL_USER || "noreply@solohéliski.com"
      }>`,
      to: process.env.BOOKING_EMAIL || "admin@solohéliski.com",
      subject: `📋 New Booking Form - ${userData?.name || "User"}`,
      html: generateAdminRegistrationEmail(registrationData, userData),
    };

    const result = await transporter.sendMail(mailOptions);
    console.log("✅ Admin registration notification email sent successfully");
    return { success: true, messageId: result.messageId };
  } catch (error) {
    console.error(
      "❌ Failed to send admin registration notification email:",
      error
    );
    return { success: false, error: error.message };
  }
};


const submitRegistrationForm = async (req, res) => {
  try {
    // Extract all fields from request body
    const {
      userId,
      // Section 1: Personal Information
      firstName: reqFirstName,
      lastName: reqLastName,
      email: reqEmail,
      phone: reqPhone,
      dateOfBirth,
      height,
      weight,
      nationality,
      passportNumber,
      passportExpiryDate,
      homeAddress,
      postalCode,
      city,
      provinceState,
      country,
      // Section 2: Trip and Accommodation
      tripName,
      skiStartDate,
      skiEndDate,
      arrivalDate,
      departureDate,
      accommodationStatus,
      accommodationName,
      accommodationAddress,
      accommodationGoogleMaps,
      // Section 3: Skier/Rider Info
      riderType,
      abilityLevel,
      daysPerYearOnSnow,
      daysOnSnowThisSeason,
      hasDoneHeliSkiing,
      heliSkiingLocation,
      knowsAvalancheAirbag,
      hasAvalancheCourse,
      avalancheCourseDetails,
      // Section 4: Equipment
      bringingOwnEquipment,
      ownEquipmentType,
      ownEquipmentBrand,
      hasAirbagBackpack,
      rentingSkis,
      rentingSnowboard,
      rentingBoots,
      rentingPoles,
      rentingAvalancheGear,
      rentingAirbagSystem,
      shoeSize,
      // Section 5: Altitude
      hasAltitudeSickness,
      hasBreathingProblems,
      hasConditionLimitingExercise,
      requiresOxygen,
      // Section 6: Medical
      emergencyContactName,
      emergencyContactRelationship,
      emergencyContactPhone,
      emergencyContactAddress,
      hasMedicalConditions,
      medicalConditionsDescription,
      hasPastSurgeries,
      pastSurgeriesDetails,
      cardiovascularIssues,
      cardiovascularOther,
      respiratoryIssues,
      respiratoryOther,
      neurologicalIssues,
      neurologicalOther,
      mentalHealthConditions,
      mentalHealthOther,
      hasBalanceMobilityIssues,
      balanceMobilityDetails,
      takingMedications,
      medicationsList,
      hasMedicationAllergies,
      medicationAllergiesList,
      carriesEpiPen,
      hasHelicopterFlyingCondition,
      helicopterFlyingConditionDetails,
      // Section 7: Dietary
      hasFoodAllergies,
      foodAllergies,
      hasCeliacDisease,
      dietaryPreferences,
      dietaryOther,
      additionalFoodComments,
      // Section 8: Insurance
      hasInsurance,
      insuranceProvider,
      insurancePolicyNumber,
      coversHelicopterEvacuation,
      coversHighRiskSnowSports,
      coversInternationalMedical,
      // Section 9: Terms
      agreesToAgentTerms,
      agreesToFollowGuideInstructions,
      agreesToAccurateMedicalInfo,
      agreesToRefundPolicy,
      agreesToDisclosurePolicy,
      // Section 10: Final
      confirmsInformationAccurate,
      understandsFormRequired,
      signature,
      signatureDate,
      // Legacy fields
      health,
      allergies,
      bookingId,
      subscribeId,
      type,
    } = req.body;

    // Helper function to clean enum fields
    const cleanEnumField = (value, validValues = ["yes", "no"]) => {
      if (value && validValues.includes(value)) return value;
      return null;
    };

    // Basic validation - check required fields from Section 1
    if (!height || !weight || !reqFirstName || !reqLastName || !reqEmail || !reqPhone) {
      return res.status(400).json({
        success: false,
        message: "Please complete all required fields in Section 1 (Personal Information)",
      });
    }

    // Validate height and weight are positive numbers
    if (isNaN(height) || parseFloat(height) <= 0) {
      return res.status(400).json({
        success: false,
        message: "Height must be a valid positive number",
      });
    }

    if (isNaN(weight) || parseFloat(weight) <= 0) {
      return res.status(400).json({
        success: false,
        message: "Weight must be a valid positive number",
      });
    }

    
    let user = null;
    let userData = {};
    let firstName = "";
    let lastName = "";
    let email = "";
    let phone = "";

    if (userId) {
      
      user = await User.findById(userId);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: "User not found",
        });
      }
      
      const nameParts = (user.name || "").trim().split(/\s+/);
      firstName = nameParts[0] || "";
      lastName = nameParts.slice(1).join(" ") || "";
      email = user.email || "";
      phone = user.phone || "";

      userData = {
        name: user.name || "",
        firstName: firstName,
        lastName: lastName,
        email: email,
        phone: phone,
      };
    } else {
      
      if (bookingId && (type === "trip" || !type || type === "deal")) {
        
        let booking = null;

        if (type === "deal") {
          booking = await Deal_Booking.findById(bookingId);
        } else {
          booking = await Booking.findById(bookingId);
        }

        if (booking) {
          firstName = booking.firstName || "";
          lastName = booking.lastName || "";
          email = booking.email || "";
          phone = booking.phone || "";

          userData = {
            name: `${firstName} ${lastName}`.trim() || "Guest User",
            firstName: firstName,
            lastName: lastName,
            email: email,
            phone: phone,
          };
        } else {
          return res.status(404).json({
            success: false,
            message: "Booking not found. Please provide booking ID or log in.",
          });
        }
      } else if (subscribeId) {
        
        const subscription = await Subscribe.findById(subscribeId);
        if (subscription) {
          firstName = subscription.firstName || "";
          lastName = subscription.lastName || "";
          email = subscription.email || "";
          phone = subscription.phone || "";

          userData = {
            name: `${firstName} ${lastName}`.trim() || "Guest User",
            firstName: firstName,
            lastName: lastName,
            email: email,
            phone: phone,
          };
        } else {
          return res.status(404).json({
            success: false,
            message:
              "Subscription not found. Please provide subscription ID or log in.",
          });
        }
      } else {
        return res.status(400).json({
          success: false,
          message:
            "Please provide booking ID, subscription ID, or log in to submit booking form.",
        });
      }
    }

    
    // Use provided form data or fall back to user/booking data
    const finalFirstName = reqFirstName?.trim() || firstName;
    const finalLastName = reqLastName?.trim() || lastName;
    const finalEmail = reqEmail?.trim().toLowerCase() || email;
    const finalPhone = reqPhone?.trim() || phone;

    
    
    const query = userId
      ? {
          userId: userId,
          ...(bookingId ? { bookingId: bookingId } : {}),
          ...(subscribeId ? { subscribeId: subscribeId } : {}),
        }
      : {
          ...(bookingId ? { bookingId: bookingId } : {}),
          ...(subscribeId ? { subscribeId: subscribeId } : {}),
        };

    const existingRegistration = await Registration.findOne(query);

    let registration;

    // Prepare registration data object with all fields
    const registrationData = {
      userId: userId || null,
      // Section 1: Personal Information
      firstName: finalFirstName,
      lastName: finalLastName,
      email: finalEmail,
      phone: finalPhone,
      dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : null,
      height: parseFloat(height),
      weight: parseFloat(weight),
      nationality: nationality?.trim() || "",
      passportNumber: passportNumber?.trim() || "",
      passportExpiryDate: passportExpiryDate ? new Date(passportExpiryDate) : null,
      homeAddress: homeAddress?.trim() || "",
      postalCode: postalCode?.trim() || "",
      city: city?.trim() || "",
      provinceState: provinceState?.trim() || "",
      country: country?.trim() || "",
      // Section 2: Trip and Accommodation
      tripName: tripName || null,
      skiStartDate: skiStartDate ? new Date(skiStartDate) : null,
      skiEndDate: skiEndDate ? new Date(skiEndDate) : null,
      arrivalDate: arrivalDate ? new Date(arrivalDate) : null,
      departureDate: departureDate ? new Date(departureDate) : null,
      // Only set enum fields if they have valid values, otherwise set to null
      accommodationStatus: (accommodationStatus && ["arranged-by-solo", "want-solo-to-arrange", "self-arranged"].includes(accommodationStatus)) 
        ? accommodationStatus 
        : null,
      accommodationName: accommodationName?.trim() || "",
      accommodationAddress: accommodationAddress?.trim() || "",
      accommodationGoogleMaps: accommodationGoogleMaps?.trim() || "",
      // Section 3: Skier/Rider Info
      riderType: (riderType && ["alpine-ski", "snowboard"].includes(riderType)) 
        ? riderType 
        : null,
      abilityLevel: (abilityLevel && ["intermediate", "advanced", "expert"].includes(abilityLevel)) 
        ? abilityLevel 
        : null,
      daysPerYearOnSnow: parseFloat(daysPerYearOnSnow) || 0,
      daysOnSnowThisSeason: parseFloat(daysOnSnowThisSeason) || 0,
      hasDoneHeliSkiing: hasDoneHeliSkiing || "",
      heliSkiingLocation: heliSkiingLocation?.trim() || "",
      knowsAvalancheAirbag: knowsAvalancheAirbag || "",
      hasAvalancheCourse: hasAvalancheCourse || "",
      avalancheCourseDetails: avalancheCourseDetails?.trim() || "",
      // Section 4: Equipment
      bringingOwnEquipment: bringingOwnEquipment || "",
      ownEquipmentType: ownEquipmentType?.trim() || "",
      ownEquipmentBrand: ownEquipmentBrand?.trim() || "",
      // Only include hasAirbagBackpack if bringingOwnEquipment is "yes" and hasAirbagBackpack is provided
      ...(bringingOwnEquipment === "yes" && (hasAirbagBackpack === "yes" || hasAirbagBackpack === "no") 
        ? { hasAirbagBackpack: hasAirbagBackpack } 
        : {}),
      rentingSkis: rentingSkis || false,
      rentingSnowboard: rentingSnowboard || false,
      rentingBoots: rentingBoots || false,
      rentingPoles: rentingPoles || false,
      rentingAvalancheGear: rentingAvalancheGear || false,
      rentingAirbagSystem: rentingAirbagSystem || false,
      shoeSize: shoeSize?.trim() || "",
      // Section 5: Altitude
      hasAltitudeSickness: hasAltitudeSickness || "",
      hasBreathingProblems: hasBreathingProblems || "",
      hasConditionLimitingExercise: hasConditionLimitingExercise || "",
      requiresOxygen: requiresOxygen || "",
      // Section 6: Medical
      emergencyContactName: emergencyContactName?.trim() || "",
      emergencyContactRelationship: emergencyContactRelationship?.trim() || "",
      emergencyContactPhone: emergencyContactPhone?.trim() || "",
      emergencyContactAddress: emergencyContactAddress?.trim() || "",
      hasMedicalConditions: hasMedicalConditions || "",
      medicalConditionsDescription: medicalConditionsDescription?.trim() || "",
      hasPastSurgeries: hasPastSurgeries || "",
      pastSurgeriesDetails: pastSurgeriesDetails?.trim() || "",
      cardiovascularIssues: Array.isArray(cardiovascularIssues) ? cardiovascularIssues : [],
      cardiovascularOther: cardiovascularOther?.trim() || "",
      respiratoryIssues: Array.isArray(respiratoryIssues) ? respiratoryIssues : [],
      respiratoryOther: respiratoryOther?.trim() || "",
      neurologicalIssues: Array.isArray(neurologicalIssues) ? neurologicalIssues : [],
      neurologicalOther: neurologicalOther?.trim() || "",
      mentalHealthConditions: Array.isArray(mentalHealthConditions) ? mentalHealthConditions : [],
      mentalHealthOther: mentalHealthOther?.trim() || "",
      hasBalanceMobilityIssues: hasBalanceMobilityIssues || "",
      balanceMobilityDetails: balanceMobilityDetails?.trim() || "",
      takingMedications: takingMedications || "",
      medicationsList: medicationsList?.trim() || "",
      hasMedicationAllergies: hasMedicationAllergies || "",
      medicationAllergiesList: medicationAllergiesList?.trim() || "",
      carriesEpiPen: carriesEpiPen || "",
      hasHelicopterFlyingCondition: hasHelicopterFlyingCondition || "",
      helicopterFlyingConditionDetails: helicopterFlyingConditionDetails?.trim() || "",
      // Section 7: Dietary
      hasFoodAllergies: hasFoodAllergies || null,
      foodAllergies: foodAllergies?.trim() || "",
      hasCeliacDisease: hasCeliacDisease || "",
      dietaryPreferences: Array.isArray(dietaryPreferences) ? dietaryPreferences : [],
      dietaryOther: dietaryOther?.trim() || "",
      additionalFoodComments: additionalFoodComments?.trim() || "",
      // Section 8: Insurance
      hasInsurance: hasInsurance || null,
      insuranceProvider: hasInsurance === "yes" ? (insuranceProvider?.trim() || "") : "",
      insurancePolicyNumber: hasInsurance === "yes" ? (insurancePolicyNumber?.trim() || "") : "",
      coversHelicopterEvacuation: hasInsurance === "yes" ? (cleanEnumField(coversHelicopterEvacuation) || null) : null,
      coversHighRiskSnowSports: hasInsurance === "yes" ? (cleanEnumField(coversHighRiskSnowSports) || null) : null,
      coversInternationalMedical: hasInsurance === "yes" ? (cleanEnumField(coversInternationalMedical) || null) : null,
      // Section 9: Terms
      agreesToAgentTerms: agreesToAgentTerms || false,
      agreesToFollowGuideInstructions: agreesToFollowGuideInstructions || false,
      agreesToAccurateMedicalInfo: agreesToAccurateMedicalInfo || false,
      agreesToRefundPolicy: agreesToRefundPolicy || false,
      agreesToDisclosurePolicy: agreesToDisclosurePolicy || false,
      // Section 10: Final
      confirmsInformationAccurate: confirmsInformationAccurate || false,
      understandsFormRequired: understandsFormRequired || false,
      signature: signature?.trim() || "",
      signatureDate: signatureDate ? new Date(signatureDate) : null,
      // Legacy fields
      health: health?.trim() || medicalConditionsDescription?.trim() || "",
      allergies: allergies?.trim() || foodAllergies?.trim() || "",
      bookingId: bookingId || null,
      subscribeId: subscribeId || null,
      type: type || "trip",
    };

    if (existingRegistration) {
      // Update existing registration
      Object.assign(existingRegistration, registrationData);
      registration = await existingRegistration.save();
      console.log("✅ Registration updated:", registration._id);
    } else {
      // Create new registration
      registration = await Registration.create(registrationData);
      console.log("✅ New registration created:", registration._id);
    }


    
    sendAdminRegistrationNotification(registration.toObject(), userData).then(
      (emailResult) => {
        if (emailResult.success) {
          console.log("📧 Admin notification email sent successfully");
        } else {
          console.warn(
            "⚠️ Admin notification email failed:",
            emailResult.error
          );
        }
      }
    );

    
    if (userData.email) {
      sendCustomerRegistrationConfirmation(
        registration.toObject(),
        userData
      ).then((emailResult) => {
        if (emailResult.success) {
          console.log(
            "📧 Customer registration confirmation email sent successfully"
          );
        } else {
          console.warn(
            "⚠️ Customer registration confirmation email failed:",
            emailResult.error
          );
        }
      });
    } else {
      console.warn(
        "⚠️ No email found, skipping customer registration confirmation email"
      );
    }

    res.status(201).json({
      success: true,
      message: "Booking form submitted successfully!",
      data: {
        registrationId: registration._id,
        userId: registration.userId,
        weight: registration.weight,
        height: registration.height,
      },
    });
  } catch (error) {
    console.error("❌ Registration form submission error:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Failed to submit registration form",
    });
  }
};


const getRegistrationByUserId = async (req, res) => {
  try {
    const { userId } = req.params;

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: "User ID is required",
      });
    }

    const registrations = await Registration.find({ userId })
      .populate("userId", "name email")
      .populate("bookingId")
      .populate("subscribeId")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: registrations.length,
      data: registrations,
    });
  } catch (error) {
    console.error("❌ Get registration by user ID error:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Failed to get registration",
    });
  }
};


const getRegistrationById = async (req, res) => {
  try {
    const { id } = req.params;

    const registration = await Registration.findById(id)
      .populate("userId", "name email")
      .populate("bookingId")
      .populate("subscribeId");

    if (!registration) {
      return res.status(404).json({
        success: false,
        message: "Registration not found",
      });
    }

    res.status(200).json({
      success: true,
      data: registration,
    });
  } catch (error) {
    console.error("❌ Get registration by ID error:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Failed to get registration",
    });
  }
};


const getAllRegistrations = async (req, res) => {
  try {
    const registrations = await Registration.find()
      .populate("userId", "name email")
      .populate("bookingId")
      .populate("subscribeId")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: registrations.length,
      data: registrations,
    });
  } catch (error) {
    console.error("❌ Get all registrations error:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Failed to get registrations",
    });
  }
};

const updateRegistrationForm = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    // Find the registration
    const registration = await Registration.findById(id);
    if (!registration) {
      return res.status(404).json({
        success: false,
        message: "Registration not found",
      });
    }

    // Helper function to clean enum fields
    const cleanEnumField = (value, validValues = ["yes", "no"]) => {
      if (value && validValues.includes(value)) return value;
      return null;
    };

    const cleanAccommodationStatus = (value) => {
      const validValues = ["arranged-by-solo", "want-solo-to-arrange", "self-arranged"];
      return cleanEnumField(value, validValues);
    };

    const cleanRiderType = (value) => {
      const validValues = ["alpine-ski", "snowboard"];
      return cleanEnumField(value, validValues);
    };

    const cleanAbilityLevel = (value) => {
      const validValues = ["intermediate", "advanced", "expert"];
      return cleanEnumField(value, validValues);
    };

    // Prepare update data with proper type conversions
    const registrationUpdateData = {
      // Section 1: Personal Information
      firstName: updateData.firstName?.trim() || registration.firstName,
      lastName: updateData.lastName?.trim() || registration.lastName,
      email: updateData.email?.trim().toLowerCase() || registration.email,
      phone: updateData.phone?.trim() || registration.phone,
      dateOfBirth: updateData.dateOfBirth ? new Date(updateData.dateOfBirth) : registration.dateOfBirth,
      height: updateData.height !== undefined ? parseFloat(updateData.height) : registration.height,
      weight: updateData.weight !== undefined ? parseFloat(updateData.weight) : registration.weight,
      nationality: updateData.nationality?.trim() || registration.nationality,
      passportNumber: updateData.passportNumber?.trim() || registration.passportNumber,
      passportExpiryDate: updateData.passportExpiryDate ? new Date(updateData.passportExpiryDate) : registration.passportExpiryDate,
      homeAddress: updateData.homeAddress?.trim() || registration.homeAddress,
      postalCode: updateData.postalCode?.trim() || registration.postalCode,
      city: updateData.city?.trim() || registration.city,
      provinceState: updateData.provinceState?.trim() || registration.provinceState,
      country: updateData.country?.trim() || registration.country,
      // Section 2: Trip and Accommodation
      tripName: updateData.tripName || registration.tripName,
      skiStartDate: updateData.skiStartDate ? new Date(updateData.skiStartDate) : registration.skiStartDate,
      skiEndDate: updateData.skiEndDate ? new Date(updateData.skiEndDate) : registration.skiEndDate,
      arrivalDate: updateData.arrivalDate ? new Date(updateData.arrivalDate) : registration.arrivalDate,
      departureDate: updateData.departureDate ? new Date(updateData.departureDate) : registration.departureDate,
      accommodationStatus: updateData.accommodationStatus !== undefined 
        ? cleanAccommodationStatus(updateData.accommodationStatus) 
        : registration.accommodationStatus,
      accommodationName: updateData.accommodationName?.trim() || registration.accommodationName,
      accommodationAddress: updateData.accommodationAddress?.trim() || registration.accommodationAddress,
      accommodationGoogleMaps: updateData.accommodationGoogleMaps?.trim() || registration.accommodationGoogleMaps,
      // Section 3: Skier/Rider Info
      riderType: updateData.riderType !== undefined 
        ? cleanRiderType(updateData.riderType) 
        : registration.riderType,
      abilityLevel: updateData.abilityLevel !== undefined 
        ? cleanAbilityLevel(updateData.abilityLevel) 
        : registration.abilityLevel,
      daysPerYearOnSnow: updateData.daysPerYearOnSnow !== undefined ? parseFloat(updateData.daysPerYearOnSnow) : registration.daysPerYearOnSnow,
      daysOnSnowThisSeason: updateData.daysOnSnowThisSeason !== undefined ? parseFloat(updateData.daysOnSnowThisSeason) : registration.daysOnSnowThisSeason,
      hasDoneHeliSkiing: updateData.hasDoneHeliSkiing !== undefined ? cleanEnumField(updateData.hasDoneHeliSkiing) : registration.hasDoneHeliSkiing,
      heliSkiingLocation: updateData.heliSkiingLocation?.trim() || registration.heliSkiingLocation,
      knowsAvalancheAirbag: updateData.knowsAvalancheAirbag !== undefined ? cleanEnumField(updateData.knowsAvalancheAirbag) : registration.knowsAvalancheAirbag,
      hasAvalancheCourse: updateData.hasAvalancheCourse !== undefined ? cleanEnumField(updateData.hasAvalancheCourse) : registration.hasAvalancheCourse,
      avalancheCourseDetails: updateData.avalancheCourseDetails?.trim() || registration.avalancheCourseDetails,
      // Section 4: Equipment
      bringingOwnEquipment: updateData.bringingOwnEquipment !== undefined ? cleanEnumField(updateData.bringingOwnEquipment) : registration.bringingOwnEquipment,
      ownEquipmentType: updateData.ownEquipmentType?.trim() || registration.ownEquipmentType,
      ownEquipmentBrand: updateData.ownEquipmentBrand?.trim() || registration.ownEquipmentBrand,
      rentingSkis: updateData.rentingSkis !== undefined ? updateData.rentingSkis : registration.rentingSkis,
      rentingSnowboard: updateData.rentingSnowboard !== undefined ? updateData.rentingSnowboard : registration.rentingSnowboard,
      rentingBoots: updateData.rentingBoots !== undefined ? updateData.rentingBoots : registration.rentingBoots,
      rentingPoles: updateData.rentingPoles !== undefined ? updateData.rentingPoles : registration.rentingPoles,
      rentingAvalancheGear: updateData.rentingAvalancheGear !== undefined ? updateData.rentingAvalancheGear : registration.rentingAvalancheGear,
      rentingAirbagSystem: updateData.rentingAirbagSystem !== undefined ? updateData.rentingAirbagSystem : registration.rentingAirbagSystem,
      shoeSize: updateData.shoeSize?.trim() || registration.shoeSize,
      // Section 5: Altitude
      hasAltitudeSickness: updateData.hasAltitudeSickness !== undefined ? cleanEnumField(updateData.hasAltitudeSickness) : registration.hasAltitudeSickness,
      hasBreathingProblems: updateData.hasBreathingProblems !== undefined ? cleanEnumField(updateData.hasBreathingProblems) : registration.hasBreathingProblems,
      hasConditionLimitingExercise: updateData.hasConditionLimitingExercise !== undefined ? cleanEnumField(updateData.hasConditionLimitingExercise) : registration.hasConditionLimitingExercise,
      requiresOxygen: updateData.requiresOxygen !== undefined ? cleanEnumField(updateData.requiresOxygen) : registration.requiresOxygen,
      // Section 6: Medical
      emergencyContactName: updateData.emergencyContactName?.trim() || registration.emergencyContactName,
      emergencyContactRelationship: updateData.emergencyContactRelationship?.trim() || registration.emergencyContactRelationship,
      emergencyContactPhone: updateData.emergencyContactPhone?.trim() || registration.emergencyContactPhone,
      emergencyContactAddress: updateData.emergencyContactAddress?.trim() || registration.emergencyContactAddress,
      hasMedicalConditions: updateData.hasMedicalConditions !== undefined ? cleanEnumField(updateData.hasMedicalConditions) : registration.hasMedicalConditions,
      medicalConditionsDescription: updateData.medicalConditionsDescription?.trim() || registration.medicalConditionsDescription,
      hasPastSurgeries: updateData.hasPastSurgeries !== undefined ? cleanEnumField(updateData.hasPastSurgeries) : registration.hasPastSurgeries,
      pastSurgeriesDetails: updateData.pastSurgeriesDetails?.trim() || registration.pastSurgeriesDetails,
      cardiovascularIssues: Array.isArray(updateData.cardiovascularIssues) ? updateData.cardiovascularIssues : registration.cardiovascularIssues,
      cardiovascularOther: updateData.cardiovascularOther?.trim() || registration.cardiovascularOther,
      respiratoryIssues: Array.isArray(updateData.respiratoryIssues) ? updateData.respiratoryIssues : registration.respiratoryIssues,
      respiratoryOther: updateData.respiratoryOther?.trim() || registration.respiratoryOther,
      neurologicalIssues: Array.isArray(updateData.neurologicalIssues) ? updateData.neurologicalIssues : registration.neurologicalIssues,
      neurologicalOther: updateData.neurologicalOther?.trim() || registration.neurologicalOther,
      mentalHealthConditions: Array.isArray(updateData.mentalHealthConditions) ? updateData.mentalHealthConditions : registration.mentalHealthConditions,
      mentalHealthOther: updateData.mentalHealthOther?.trim() || registration.mentalHealthOther,
      hasBalanceMobilityIssues: updateData.hasBalanceMobilityIssues !== undefined ? cleanEnumField(updateData.hasBalanceMobilityIssues) : registration.hasBalanceMobilityIssues,
      balanceMobilityDetails: updateData.balanceMobilityDetails?.trim() || registration.balanceMobilityDetails,
      takingMedications: updateData.takingMedications !== undefined ? cleanEnumField(updateData.takingMedications) : registration.takingMedications,
      medicationsList: updateData.medicationsList?.trim() || registration.medicationsList,
      hasMedicationAllergies: updateData.hasMedicationAllergies !== undefined ? cleanEnumField(updateData.hasMedicationAllergies) : registration.hasMedicationAllergies,
      medicationAllergiesList: updateData.medicationAllergiesList?.trim() || registration.medicationAllergiesList,
      carriesEpiPen: updateData.carriesEpiPen !== undefined ? cleanEnumField(updateData.carriesEpiPen) : registration.carriesEpiPen,
      hasHelicopterFlyingCondition: updateData.hasHelicopterFlyingCondition !== undefined ? cleanEnumField(updateData.hasHelicopterFlyingCondition) : registration.hasHelicopterFlyingCondition,
      helicopterFlyingConditionDetails: updateData.helicopterFlyingConditionDetails?.trim() || registration.helicopterFlyingConditionDetails,
      // Section 7: Dietary
      hasFoodAllergies: updateData.hasFoodAllergies !== undefined ? cleanEnumField(updateData.hasFoodAllergies) : registration.hasFoodAllergies,
      foodAllergies: updateData.foodAllergies?.trim() || registration.foodAllergies,
      hasCeliacDisease: updateData.hasCeliacDisease !== undefined ? cleanEnumField(updateData.hasCeliacDisease) : registration.hasCeliacDisease,
      dietaryPreferences: Array.isArray(updateData.dietaryPreferences) ? updateData.dietaryPreferences : registration.dietaryPreferences,
      dietaryOther: updateData.dietaryOther?.trim() || registration.dietaryOther,
      additionalFoodComments: updateData.additionalFoodComments?.trim() || registration.additionalFoodComments,
      // Section 8: Insurance
      hasInsurance: updateData.hasInsurance !== undefined ? cleanEnumField(updateData.hasInsurance) : registration.hasInsurance,
      insuranceProvider: updateData.insuranceProvider?.trim() || registration.insuranceProvider,
      insurancePolicyNumber: updateData.insurancePolicyNumber?.trim() || registration.insurancePolicyNumber,
      coversHelicopterEvacuation: updateData.coversHelicopterEvacuation !== undefined ? cleanEnumField(updateData.coversHelicopterEvacuation) : registration.coversHelicopterEvacuation,
      coversHighRiskSnowSports: updateData.coversHighRiskSnowSports !== undefined ? cleanEnumField(updateData.coversHighRiskSnowSports) : registration.coversHighRiskSnowSports,
      coversInternationalMedical: updateData.coversInternationalMedical !== undefined ? cleanEnumField(updateData.coversInternationalMedical) : registration.coversInternationalMedical,
      // Section 9: Terms
      agreesToAgentTerms: updateData.agreesToAgentTerms !== undefined ? updateData.agreesToAgentTerms : registration.agreesToAgentTerms,
      agreesToFollowGuideInstructions: updateData.agreesToFollowGuideInstructions !== undefined ? updateData.agreesToFollowGuideInstructions : registration.agreesToFollowGuideInstructions,
      agreesToAccurateMedicalInfo: updateData.agreesToAccurateMedicalInfo !== undefined ? updateData.agreesToAccurateMedicalInfo : registration.agreesToAccurateMedicalInfo,
      agreesToRefundPolicy: updateData.agreesToRefundPolicy !== undefined ? updateData.agreesToRefundPolicy : registration.agreesToRefundPolicy,
      agreesToDisclosurePolicy: updateData.agreesToDisclosurePolicy !== undefined ? updateData.agreesToDisclosurePolicy : registration.agreesToDisclosurePolicy,
      // Section 10: Final
      confirmsInformationAccurate: updateData.confirmsInformationAccurate !== undefined ? updateData.confirmsInformationAccurate : registration.confirmsInformationAccurate,
      understandsFormRequired: updateData.understandsFormRequired !== undefined ? updateData.understandsFormRequired : registration.understandsFormRequired,
      signature: updateData.signature?.trim() || registration.signature,
      signatureDate: updateData.signatureDate ? new Date(updateData.signatureDate) : registration.signatureDate,
      // Legacy fields
      health: updateData.medicalConditionsDescription?.trim() || registration.medicalConditionsDescription || "",
      allergies: updateData.foodAllergies?.trim() || registration.foodAllergies || "",
    };

    // Conditionally add hasAirbagBackpack only if bringingOwnEquipment is "yes"
    if (registrationUpdateData.bringingOwnEquipment === "yes" && updateData.hasAirbagBackpack !== undefined) {
      if (updateData.hasAirbagBackpack === "yes" || updateData.hasAirbagBackpack === "no") {
        registrationUpdateData.hasAirbagBackpack = updateData.hasAirbagBackpack;
      }
    } else if (registrationUpdateData.bringingOwnEquipment !== "yes") {
      registrationUpdateData.hasAirbagBackpack = null;
    }

    // Update the registration
    Object.assign(registration, registrationUpdateData);
    const updatedRegistration = await registration.save();

    res.status(200).json({
      success: true,
      message: "Registration form updated successfully",
      data: updatedRegistration,
    });
  } catch (error) {
    console.error("❌ Update registration form error:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Failed to update registration form",
    });
  }
};

module.exports = {
  submitRegistrationForm,
  getRegistrationByUserId,
  getRegistrationById,
  getAllRegistrations,
  updateRegistrationForm,
};
