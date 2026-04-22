const Booking = require("../models/bookingModel");
const Trip = require("../models/tripModel");
const User = require("../models/userModel");
const Referral = require("../models/referralModel");
const transporter = require("../config/email");

// ✅ Email template function for ADMIN booking notifications
const generateAdminBookingEmail = (
  bookingData,
  tripData,
  weekData,
  userData
) => {
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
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
          border-left: 4px solid #0a4076;
        }
        .customer-section {
          border-left-color: #0a4076;
        }
        .trip-section {
          border-left-color: #10b981;
        }
        .payment-section {
          border-left-color: #f59e0b;
        }
        .label {
          font-weight: bold;
          color: #0a4076;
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
          background-color: #dbeafe;
          padding: 15px;
          border-radius: 5px;
          border-left: 4px solid #3b82f6;
          margin-bottom: 20px;
        }
        .amount-highlight {
          background-color: #dcfce7;
          border-left: 4px solid #10b981;
          padding: 15px;
          border-radius: 5px;
          margin: 10px 0;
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
      </style>
    </head>
    <body>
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
        <div class="highlight">
          <strong>New booking received on ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}</strong>
          <br>
          <span>Booking ID: ${bookingData._id}</span>
        </div>

        <div class="section customer-section">
          <h2>👤 Customer Information</h2>
          <div class="grid-2">
            <div>
              <p><span class="label">Name:</span> ${
                bookingData.firstName || userData?.name || "Not provided"
              } ${bookingData.lastName || ""}</p>
              <p><span class="label">Email:</span> <a href="mailto:${
                bookingData.email || userData?.email || "Not provided"
              }">${
    bookingData.email || userData?.email || "Not provided"
  }</a></p>
            </div>
            <div>
              <p><span class="label">Phone:</span> <a href="tel:${
                bookingData.phone || "Not provided"
              }">${bookingData.phone || "Not provided"}</a></p>
              <p><span class="label">IP Address:</span> ${
                bookingData.ipAddress || "Not available"
              }</p>
              <p><span class="label">User Account:</span> ${
                userData ? "Registered User" : "Guest Booking"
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
              <p><span class="label">Week:</span> ${
                weekData.weekName || "Not specified"
              }</p>
            </div>
            <div>
              <p><span class="label">Participants:</span> ${
                bookingData.participants
              }</p>
              <p><span class="label">Dates:</span> ${
                weekData.dates?.[0]
                  ? new Date(weekData.dates[0]).toLocaleDateString()
                  : "N/A"
              } - ${
    weekData.dates?.[1]
      ? new Date(weekData.dates[1]).toLocaleDateString()
      : "N/A"
  }</p>
              <p><span class="label">Remaining Spots:</span> ${
                weekData.spotsTotal
              }</p>
            </div>
          </div>
        </div>

        <div class="section payment-section">
          <h2>💰 Payment Details</h2>
          <div class="amount-highlight">
            <strong style="font-size: 1.2em;">Total Amount: ${formatCurrency(
              bookingData.amount
            )}</strong>
          </div>
          
          <div class="grid-2">
            <div>
              <p><span class="label">Payment Method:</span> ${
                bookingData.paymentMethod || "Not specified"
              }</p>
              <p><span class="label">Payment Status:</span> ${
                bookingData.paymentStatus || "CREATED"
              }</p>
              ${
                bookingData.remainingAmount > 0
                  ? `
                <p><span class="label">Remaining Amount:</span> ${formatCurrency(
                  bookingData.remainingAmount
                )}</p>
              `
                  : ""
              }
            </div>
            <div>
              ${
                bookingData.couponCode
                  ? `
                <p><span class="label">Coupon Used:</span> ${
                  bookingData.couponCode
                }</p>
                <p><span class="label">Coupon Discount:</span> ${formatCurrency(
                  bookingData.couponDiscount || 0
                )}</p>
              `
                  : ""
              }
              ${
                bookingData.creditsUsed > 0
                  ? `
                <p><span class="label">Credits Used:</span> ${formatCurrency(
                  bookingData.creditsUsed
                )}</p>
              `
                  : ""
              }
              ${
                bookingData.loyaltyCreditsEarned > 0
                  ? `
                <p><span class="label">Loyalty Credits Earned:</span> ${formatCurrency(
                  bookingData.loyaltyCreditsEarned
                )}</p>
              `
                  : ""
              }
            </div>
          </div>

          ${
            bookingData.referralCodeUsed
              ? `
            <div style="margin-top: 15px;">
              <p><span class="label">Referral Code Used:</span> ${bookingData.referralCodeUsed}</p>
            </div>
          `
              : ""
          }
        </div>

        <div style="text-align: center; margin-top: 30px;">
          <a href="mailto:${bookingData.email || userData?.email || "#"}" 
             style="background: #0a4076; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block; margin: 5px;">
            📧 Contact Customer
          </a>
          <a href="${process.env.ADMIN_URL || "#"}/bookings" 
             style="background: #10b981; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block; margin: 5px;">
            📊 View in Admin
          </a>
        </div>
      </div>

      <div class="footer">
        <p>This email was automatically generated from the Solo HeliSki Booking System.</p>
        <p>© ${new Date().getFullYear()} Solo HeliSki. All rights reserved.</p>
      </div>
    </body>
    </html>
  `;
};

// ✅ Function to send booking notification email to ADMIN
const sendAdminBookingNotification = async (
  bookingData,
  tripData,
  weekData,
  userData
) => {
  try {
    const mailOptions = {
      from: `Solo HeliSki Bookings <${
        process.env.EMAIL_USER || "noreply@solohéliski.com"
      }>`,
      to: process.env.BOOKING_EMAIL || "bookings@soloheliski.com",
      subject: `🚁 New Booking - ${tripData.destination} - ${
        bookingData.firstName || userData?.name || "Customer"
      }`,
      html: generateAdminBookingEmail(
        bookingData,
        tripData,
        weekData,
        userData
      ),
    };

    const result = await transporter.sendMail(mailOptions);
    console.log("✅ Admin booking notification email sent successfully");
    return { success: true, messageId: result.messageId };
  } catch (error) {
    console.error("❌ Failed to send admin booking notification email:", error);
    return { success: false, error: error.message };
  }
};

// ✅ Helper function to get first name
const getFirstName = (bookingData, userData) => {
  if (bookingData.firstName) return bookingData.firstName;
  if (userData?.name) {
    return userData.name.trim().split(/\s+/)[0];
  }
  return "";
};

// ✅ Helper function to format trip date
const formatTripDate = (weekData) => {
  if (!weekData?.dates || weekData.dates.length === 0) return "Not specified";
  if (weekData.dates.length === 1) {
    return new Date(weekData.dates[0]).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }
  if (weekData.dates.length === 2) {
    const startDate = new Date(weekData.dates[0]).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
    const endDate = new Date(weekData.dates[1]).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
    return `${startDate} - ${endDate}`;
  }
  return "Not specified";
};

// ✅ Email template function for CUSTOMER booking confirmation
const generateCustomerBookingConfirmation = (
  bookingData,
  tripData,
  weekData,
  userData,
  creditsInfo
) => {
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  const firstName = getFirstName(bookingData, userData);
  const tripName = tripData.destination || "your trip";
  const tripDate = formatTripDate(weekData);
  const totalAmount = formatCurrency(bookingData.amount);
  const amountPaid = formatCurrency(
    bookingData.amount -
      (bookingData.couponDiscount || 0) -
      (bookingData.creditsUsed || 0)
  );
  const remainingBalance = formatCurrency(bookingData.remainingAmount || 0);
  const contactUrl = `${
    process.env.FRONTEND_URL || "https://soloheliski.com"
  }/contact`;

  // ✅ Extract userId for unsubscribe link
  const userId =
    userData?._id ||
    (bookingData.user
      ? typeof bookingData.user === "string"
        ? bookingData.user
        : bookingData.user._id || bookingData.user
      : null);
  const customerEmail = bookingData.email || userData?.email || "";
  const unsubscribeUrl = userId
    ? `${
        process.env.FRONTEND_URL || "https://soloheliski.com"
      }/unsubscribe?userId=${userId}`
    : `${
        process.env.FRONTEND_URL || "https://soloheliski.com"
      }/unsubscribe?email=${encodeURIComponent(customerEmail)}`;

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
        .details-list {
          list-style: none;
          padding: 0;
          margin: 20px 0;
        }
        .details-list li {
          padding: 8px 0;
          border-bottom: 1px solid #e5e7eb;
        }
        .details-list li:last-child {
          border-bottom: none;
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
          font-size: 16px;
          font-weight: 600;
          color: #333;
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
          margin: 30px 0;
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
              <strong>To:</strong> ${customerEmail}
              <a href="${unsubscribeUrl}" style="color: #174491; text-decoration: none; margin-left: 10px;">Unsubscribe</a>
            </div>
          </div>
          <div class="greeting">
            Hi ${firstName || "there"},
          </div>

          <div class="main-message">
            <p>
              Your heli-ski adventure is confirmed. Here are your details:
            </p>
          </div>

          <ul class="details-list">
            <li>• Trip: <strong>${tripName}</strong></li>
            <li>• Date: <strong>${tripDate}</strong></li>
            <li>• Total Price: <strong>${totalAmount}</strong></li>
            <li>• Amount Paid: <strong>${amountPaid}</strong></li>
            ${
              bookingData.remainingAmount > 0
                ? `<li>• Remaining Balance: <strong>${remainingBalance}</strong></li>`
                : ""
            }
            <li>• Booking ID: <strong>${bookingData._id}</strong></li>
          </ul>

          <p style="font-size: 16px; color: #555; line-height: 1.8; margin: 30px 0;">
            We'll follow up with logistics, packing tips, and weather windows as we get closer. Get ready.
          </p>

          <div class="tagline">
            <p>More runs. More powder. More heli.</p>
          </div>

          <div class="button-container">
            <a href="${contactUrl}" class="cta-button" style="background: #174491; color: #ffffff !important; padding: 14px 32px; text-decoration: none; border-radius: 6px; display: inline-block; margin: 30px auto; font-weight: 600; font-size: 16px; text-align: center;">
              Contact Us →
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

const sendCustomerBookingConfirmation = async (
  bookingData,
  tripData,
  weekData,
  userData,
  creditsInfo
) => {
  try {
    if (!bookingData) {
      console.error(
        "❌ sendCustomerBookingConfirmation: bookingData is missing"
      );
      return { success: false, error: "Booking data is missing" };
    }

    if (!tripData) {
      console.error("❌ sendCustomerBookingConfirmation: tripData is missing");
      return { success: false, error: "Trip data is missing" };
    }

    if (!weekData) {
      console.error("❌ sendCustomerBookingConfirmation: weekData is missing");
      return { success: false, error: "Week data is missing" };
    }

    // ✅ Always send email if an address exists
    const customerEmail = bookingData.email || userData?.email;
    if (!customerEmail) {
      console.warn(
        "⚠️ No customer email found, skipping confirmation email. Booking ID:",
        bookingData._id
      );
      return { success: false, error: "No customer email found" };
    }

    const mailOptions = {
      from: `Solo HeliSki <${
        process.env.EMAIL_USER || "noreply@solohéliski.com"
      }>`,
      to: customerEmail,
      subject: `You're Booked: ${
        tripData.destination || "Trip"
      } — ${formatTripDate(weekData)}`,
      html: generateCustomerBookingConfirmation(
        bookingData,
        tripData,
        weekData,
        userData,
        creditsInfo
      ),
    };

    const result = await transporter.sendMail(mailOptions);
    console.log(
      "✅ Booking confirmation email sent successfully. Message ID:",
      result.messageId,
      "To:",
      customerEmail
    );

    return { success: true, messageId: result.messageId };
  } catch (error) {
    console.error("❌ Failed to send booking confirmation email:", error);
    console.error("❌ Error details:", {
      message: error.message,
      stack: error.stack,
      bookingId: bookingData?._id,
      email: bookingData?.email || userData?.email,
    });
    return { success: false, error: error.message };
  }
};

const createBooking = async (req, res) => {
  try {
    const {
      userId,
      tripId,
      weekId,
      participants,
      amount,
      couponCode,
      couponDiscount,
      paymentMethod,
      referralCode,
      remainingAmount,
      creditsUsed,
      firstName,
      lastName,
      email,
      phone,
      agreedToTerms,
      agreedToPrivacy,
      mailingNotMandatory,
    } = req.body;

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

    const ipAddress =
      req.ip ||
      req.connection.remoteAddress ||
      req.socket.remoteAddress ||
      (req.connection.socket ? req.connection.socket.remoteAddress : null) ||
      req.headers["x-forwarded-for"]?.split(",")[0]?.trim() ||
      req.headers["x-real-ip"] ||
      "Unknown";

    const trip = await Trip.findById(tripId);
    if (!trip)
      return res
        .status(404)
        .json({ success: false, message: "Trip not found" });

    const week = trip.weeks.id(weekId);
    if (!week)
      return res
        .status(404)
        .json({ success: false, message: "Week not found" });

    let user = null;
    let loyaltyCredits = 0;
    let newCreditBalance = 0;

    const checkAndResetExpiredCredits = (user) => {
      if (!user.creditsExpiryDate) return;

      const now = new Date();
      if (now > user.creditsExpiryDate) {
        user.credits = 0;
        user.creditsExpiryDate = null;
        return true;
      }
      return false;
    };

    const updateCreditsExpiry = (user) => {
      const expiryDate = new Date();
      expiryDate.setDate(expiryDate.getDate() + 14);
      user.creditsExpiryDate = expiryDate;
    };

    if (userId) {
      user = await User.findById(userId);
      if (!user) {
        return res
          .status(404)
          .json({ success: false, message: "User not found" });
      }

      // ✅ If user checked "I agree to joining the mailing list", update emailNotification to true
      if (mailingNotMandatory === true || mailingNotMandatory === "true") {
        console.log(
          "🔔 User checked mailing list checkbox, updating emailNotification to true for userId:",
          userId
        );
        user.emailNotification = true;
      }

      const creditsWereReset = checkAndResetExpiredCredits(user);

      // ✅ Save user if emailNotification was updated or credits were reset
      if (
        mailingNotMandatory === true ||
        mailingNotMandatory === "true" ||
        creditsWereReset
      ) {
        await user.save();
        if (mailingNotMandatory === true || mailingNotMandatory === "true") {
          console.log(
            "✅ Updated emailNotification to true for user:",
            userId,
            "Current value:",
            user.emailNotification
          );
        }
      }

      if (creditsUsed > user.credits) {
        return res.status(400).json({
          success: false,
          message: "Not enough credits available",
        });
      }

      if (week.loyaltyValue > 0) {
        if (week.loyaltyType === "percentage") {
          const totalTripPrice = week.price * participants;
          loyaltyCredits = (totalTripPrice * week.loyaltyValue) / 100;
        } else if (week.loyaltyType === "amount") {
          loyaltyCredits = week.loyaltyValue * participants;
        }
        loyaltyCredits = Math.round(loyaltyCredits * 100) / 100;
      }

      if (creditsUsed > 0) {
        user.credits -= creditsUsed;

        updateCreditsExpiry(user);
      }

      if (loyaltyCredits > 0) {
        user.credits += loyaltyCredits;

        updateCreditsExpiry(user);
      }

      if (creditsUsed > 0 || loyaltyCredits > 0) {
        await user.save();
      }

      newCreditBalance = user.credits;
    }

    if (week.spotsTotal < participants) {
      return res.status(400).json({
        success: false,
        message: "Not enough spots available for this week",
      });
    }

    const booking = await Booking.create({
      user: userId || null,
      trip: tripId,
      week: weekId,
      firstName: firstName || null,
      lastName: lastName || null,
      email: email || null,
      phone: phone || null,
      participants,
      amount,
      couponCode,
      couponDiscount,
      paymentMethod,
      referralCodeUsed: referralCode || null,
      remainingAmount,
      loyaltyCreditsEarned: loyaltyCredits,
      creditsUsed: creditsUsed || 0,
      ipAddress: ipAddress,
      agreedToTerms: agreedToTerms,
      agreedToPrivacy: agreedToPrivacy,
      mailingNotMandatory: mailingNotMandatory || false,
      paymentStatus: "CREATED",
    });

    week.spotsTotal -= participants;

    if (week.spotsTotal <= 0) {
      week.status = "waitlist";
    }

    await trip.save();

    if (referralCode) {
      const referral = await Referral.findOne({
        link: { $regex: `${referralCode}$` },
        isActive: true,
      });

      if (referral) {
        referral.bookings += participants;

        if (referral.expiry && new Date() > referral.expiry) {
          referral.isActive = false;
        }

        await referral.save();
      }
    }

    let adminEmailResult = { success: false, error: "Not attempted" };
    try {
      adminEmailResult = await sendAdminBookingNotification(
        booking.toObject(),
        trip.toObject(),
        week.toObject(),
        user ? user.toObject() : null
      );

      if (adminEmailResult.success) {
        console.log(
          "✅ Admin booking notification email sent successfully for booking:",
          booking._id
        );
      } else {
        console.error(
          "❌ Admin booking notification email failed:",
          adminEmailResult.error
        );
      }
    } catch (adminEmailError) {
      console.error(
        "❌ Error sending admin booking notification email:",
        adminEmailError
      );
      adminEmailResult = { success: false, error: adminEmailError.message };
    }

    const responseData = {
      success: true,
      message: "Booking created successfully",
      booking,
      creditsUsed: creditsUsed || 0,
      loyaltyCreditsAdded: loyaltyCredits,
      adminEmailSent: adminEmailResult.success,
    };

    if (userId) {
      responseData.newCreditBalance = newCreditBalance;
      console.log("💰 Returning credit balance in response:", {
        userId,
        newCreditBalance,
        creditsUsed: creditsUsed || 0,
        loyaltyCreditsAdded: loyaltyCredits,
      });
    }

    res.json(responseData);
  } catch (err) {
    console.error("❌ Booking creation error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

const getBookings = async (req, res) => {
  try {
    const { email } = req.query;

    const query = {};
    if (email) {
      query.email = email.toLowerCase();
    }

    const bookings = await Booking.find(query)
      .populate("user", "name email referralCode credits")
      .populate("trip", "destination location weeks");
    res.json({ success: true, bookings });
  } catch (err) {
    console.error("❌ Get bookings error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

const getUserBookings = async (req, res) => {
  try {
    const { userId } = req.params;

    const bookings = await Booking.find({ user: userId })
      .populate("user", "name email credits")
      .populate("trip", "destination location weeks");

    res.json({ success: true, bookings });
  } catch (err) {
    console.error("❌ Get user bookings error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

const getBookingById = async (req, res) => {
  try {
    const { id } = req.params;

    const booking = await Booking.findById(id)
      .populate("user", "name email credits")
      .populate("trip", "destination location");

    if (!booking) {
      return res
        .status(404)
        .json({ success: false, message: "Booking not found" });
    }

    res.json({ success: true, data: booking });
  } catch (err) {
    console.error("❌ Get booking by ID error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

module.exports = {
  createBooking,
  getBookings,
  getUserBookings,
  getBookingById,
  sendCustomerBookingConfirmation,
};
