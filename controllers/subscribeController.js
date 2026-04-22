const paypal = require("@paypal/checkout-server-sdk");
const client = require("../config/paypal");
const Subscribe = require("../models/subscribeModel");
const coinbase = require("coinbase-commerce-node");
const { sendApplicationNotification } = require("../services/emailService");
const { resources, Webhook } = coinbase;
const { Charge } = resources;
const transporter = require("../config/email");

const Success = process.env.SUCCESS_URL;
const Cancel = process.env.CANCEL_URL;

// ✅ Helper function to get first name
const getFirstName = (subscriptionData) => {
  if (subscriptionData.firstName) return subscriptionData.firstName;
  return "";
};

// ✅ Email template function for CUSTOMER subscription form submission (before payment)
const generateSubscriptionFormSubmissionEmail = (subscriptionData) => {
  const firstName = getFirstName(subscriptionData);
  const dealsUrl = `${
    process.env.FRONTEND_URL || "https://soloheliski.com"
  }//last-minute-deals`;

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
          background-color: #f5f5f5;
        }
        .container {
          background: white;
          border-radius: 10px;
          overflow: hidden;
          box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }
        .header {
          background: #D9D9D9;
          color: white;
          padding: 40px 30px;
          text-align: center;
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
          padding: 40px 30px;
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
          margin-top: 40px;
          padding-top: 30px;
          border-top: 1px solid #e5e7eb;
        }
        .signature p {
          margin: 8px 0;
          color: #666;
          font-size: 14px;
        }
        .footer {
          background-color: #f9fafb;
          padding: 30px;
          text-align: center;
          color: #666;
          font-size: 12px;
          border-top: 1px solid #e5e7eb;
        }
        .footer p {
          margin: 5px 0;
        }
        .footer a {
          color: #174491;
          text-decoration: none;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div class="logo-container">
            <img src="https://res.cloudinary.com/dbzqkc8w1/image/upload/v1762009859/logo_k5gcym.png" alt="SoloHeliSki Logo" style="max-width: 200px; height: auto; margin-bottom: 20px;">
            <p class="slogan">The world's largest platform matching solos into exclusive groups for more heli runs.</p>
          </div>
        </div>
        <div class="content">
          <div class="greeting">
            Hi ${firstName || "there"},
          </div>

          <div class="main-message">
            <p>
              We have received your form to become a subscriber. You are one step closer to receiving the best deals and offers of the pow world.
            </p>
          </div>

          <div class="tagline">
            <p>More runs. More powder. More heli.</p>
          </div>

          <div class="button-container">
            <a href="${dealsUrl}" class="cta-button" style="background: #174491; color: #ffffff !important; padding: 14px 32px; text-decoration: none; border-radius: 6px; display: inline-block; margin: 30px auto; font-weight: 600; font-size: 16px; text-align: center;">
              See All Last-Minute Deals →
            </a>
          </div>

          <div class="signature">
            <p style="margin: 0; color: #333; font-weight: 600;">— The SoloHeliSki Team</p>
            <p style="margin: 8px 0 0 0;">
              <a href="${
                process.env.FRONTEND_URL || "https://soloheliski.com"
              }" style="color: #174491; text-decoration: none; font-weight: 500;">www.soloheliski.com</a>
            </p>
            <p style="margin: 12px 0 0 0; font-size: 13px; color: #666; font-style: italic;">
              The world's largest platform matching solos into exclusive groups for more heli runs.
            </p>
          </div>
        </div>

        <div class="footer">
          <p>© ${new Date().getFullYear()} Solo HeliSki. All rights reserved.</p>
          <p>
            <a href="${
              process.env.FRONTEND_URL || "https://soloheliski.com"
            }">Visit our website</a> | 
            <a href="mailto:${
              process.env.BOOKING_EMAIL || "info@soloheliski.com"
            }">Contact us</a>
          </p>
        </div>
      </div>
    </body>
    </html>
  `;
};

// ✅ Email template function for CUSTOMER subscription confirmation (after successful payment)
const generateCustomerSubscriptionConfirmation = (subscriptionData) => {
  const firstName = getFirstName(subscriptionData);
  const dealsUrl = `${
    process.env.FRONTEND_URL || "https://soloheliski.com"
  }/last-minute-deals`;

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
          <div class="greeting">
            Hi ${firstName || "there"},
          </div>

          <div class="main-message">
            <p>
              You'll now be first in line for last-minute heli spots and flash pricing; often during the best snow windows. Keep an eye on your account; when deals drop, they go fast.
            </p>
          </div>

          <div class="tagline">
            <p>More runs. More powder. More heli.</p>
          </div>

          <div class="button-container">
            <a href="${dealsUrl}" class="cta-button" style="background: #174491; color: #ffffff !important; padding: 14px 32px; text-decoration: none; border-radius: 6px; display: inline-block; margin: 30px auto; font-weight: 600; font-size: 16px; text-align: center;">
              See All Last-Minute Deals →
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

// ✅ Function to send customer subscription form submission email (before payment)
const sendSubscriptionFormSubmissionEmail = async (subscriptionData) => {
  try {
    if (!subscriptionData.email) {
      console.warn(
        "⚠️ No customer email found, skipping form submission email"
      );
      return { success: false, error: "No customer email found" };
    }

    const mailOptions = {
      from: `Solo HeliSki <${
        process.env.EMAIL_USER || "noreply@solohéliski.com"
      }>`,
      to: subscriptionData.email,
      subject: `Subscription Form Submitted: SoloHeliSki Last-Minute Deals`,
      html: generateSubscriptionFormSubmissionEmail(subscriptionData),
    };

    const result = await transporter.sendMail(mailOptions);
    console.log(
      "✅ Customer subscription form submission email sent successfully"
    );
    return { success: true, messageId: result.messageId };
  } catch (error) {
    console.error(
      "❌ Failed to send customer subscription form submission email:",
      error
    );
    return { success: false, error: error.message };
  }
};

// ✅ Function to send customer subscription confirmation email (after successful payment)
const sendCustomerSubscriptionConfirmation = async (subscriptionData) => {
  try {
    if (!subscriptionData.email) {
      console.warn("⚠️ No customer email found, skipping confirmation email");
      return { success: false, error: "No customer email found" };
    }

    const mailOptions = {
      from: `Solo HeliSki <${
        process.env.EMAIL_USER || "noreply@solohéliski.com"
      }>`,
      to: subscriptionData.email,
      subject: `Subscribed: SoloHeliSki Last-Minute Deals`,
      html: generateCustomerSubscriptionConfirmation(subscriptionData),
    };

    const result = await transporter.sendMail(mailOptions);
    console.log(
      "✅ Customer subscription confirmation email sent successfully"
    );
    return { success: true, messageId: result.messageId };
  } catch (error) {
    console.error(
      "❌ Failed to send customer subscription confirmation email:",
      error
    );
    return { success: false, error: error.message };
  }
};

exports.submitApplication = async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      email,
      phone,
      whatsapp,
      country,
      gender,
      age,
      skillLevel,
      hasHeliskiExp,
      numPeople,
      numHellDays,
      preferredDates,
      preferredDestinations,
      readiness,
      flexibleWithDestination,
      specialNotes,
      userId,
      agreedToTerms,
      agreedToPrivacyPolicy,
      agreeToMailingList,
      paymentMethod,
      paymentStatus,
      subscribeStatus,
      status,
      payableAmount,
      paymentData,
      subscriptionStartDate,
      subscriptionEndDate,
      paidAt,
    } = req.body;

    // ✅ Validate all mandatory agreements (only for NEW applications, not updates with payment)
    const isPaymentUpdate = paymentMethod || paymentStatus || subscribeStatus;
    if (!isPaymentUpdate) {
      if (agreedToTerms === undefined || agreedToTerms === false) {
        return res.status(400).json({
          success: false,
          error: "You must agree to the Terms & Conditions to submit your application",
        });
      }
      if (agreedToPrivacyPolicy === undefined || agreedToPrivacyPolicy === false) {
        return res.status(400).json({
          success: false,
          error: "You must agree to the Privacy Policy to submit your application",
        });
      }
      if (agreeToMailingList === undefined || agreeToMailingList === false) {
        return res.status(400).json({
          success: false,
          error: "You must agree to joining the mailing list to submit your application",
        });
      }
    }

    console.log("➡️ Submit Application Request Body:", req.body);

    // ✅ Normalize optional enum fields: convert empty strings to undefined
    const normalizeOptionalEnum = (value, enumValues) => {
      // If empty string or null, return undefined (will use default or skip update)
      if (value === "" || value === null || value === undefined)
        return undefined;
      // If value is in enum, return it; otherwise return undefined
      return enumValues.includes(value) ? value : undefined;
    };

    // Normalize gender field (empty string becomes undefined, which triggers default "male" on create, or skips on update)
    const normalizedGender = normalizeOptionalEnum(gender, [
      "male",
      "female",
      "other",
    ]);

    // ✅ Check if email already exists and UPDATE instead of creating new
    const existingApplication = await Subscribe.findOne({ email });

    let subscribe;
    let isNewApplication = false;

    if (existingApplication) {
      // ✅ Build update object with conditional fields
      const updateData = {
        firstName,
        lastName,
        phone,
        whatsapp,
        country,
        age,
        skillLevel,
        hasHeliskiExp: hasHeliskiExp || false,
        numPeople,
        numHellDays,
        preferredDates,
        preferredDestinations: preferredDestinations || [],
        readiness,
        flexibleWithDestination,
        specialNotes,
        userId: userId || existingApplication.userId,
        updatedAt: new Date(),
      };

      // ✅ Only update gender if a valid value is provided (not empty string)
      if (normalizedGender !== undefined) {
        updateData.gender = normalizedGender;
      }

      // ✅ Only update agreement fields if they are provided (not during payment updates)
      if (agreedToTerms !== undefined) {
        updateData.agreedToTerms = agreedToTerms;
      }
      if (agreedToPrivacyPolicy !== undefined) {
        updateData.agreedToPrivacyPolicy = agreedToPrivacyPolicy;
      }
      if (agreeToMailingList !== undefined) {
        updateData.agreeToMailingList = agreeToMailingList;
      }

      // ✅ Only update payment-related fields if they are provided
      if (paymentMethod !== undefined) updateData.paymentMethod = paymentMethod;
      if (paymentStatus !== undefined) updateData.paymentStatus = paymentStatus;
      if (subscribeStatus !== undefined)
        updateData.subscribeStatus = subscribeStatus;
      if (status !== undefined) updateData.status = status;
      if (payableAmount !== undefined) updateData.payableAmount = payableAmount;
      if (paymentData !== undefined) updateData.paymentData = paymentData;
      if (subscriptionStartDate !== undefined)
        updateData.subscriptionStartDate = subscriptionStartDate;
      if (subscriptionEndDate !== undefined)
        updateData.subscriptionEndDate = subscriptionEndDate;
      if (paidAt !== undefined) updateData.paidAt = paidAt;

      // ✅ Update existing application
      subscribe = await Subscribe.findOneAndUpdate({ email }, updateData, {
        new: true, // Return updated document
        runValidators: true, // Run model validations on update
      });

      console.log("✅ Application Updated Successfully:", subscribe._id);
    } else {
      // ✅ Create new subscription application
      const createData = {
        firstName,
        lastName,
        email,
        phone,
        whatsapp,
        country,
        age,
        skillLevel,
        hasHeliskiExp: hasHeliskiExp || false,
        numPeople,
        numHellDays,
        preferredDates,
        preferredDestinations: preferredDestinations || [],
        readiness,
        flexibleWithDestination,
        specialNotes,
        agreedToTerms,
        agreedToPrivacyPolicy,
        agreeToMailingList,
        status: status || "new",
        paymentStatus: paymentStatus || "CREATED",
        subscribeStatus: subscribeStatus || "inactive",
        paymentMethod: paymentMethod || null,
        payableAmount: payableAmount || 0,
        paymentData: paymentData || {},
        subscriptionStartDate: subscriptionStartDate || null,
        subscriptionEndDate: subscriptionEndDate || null,
        paidAt: paidAt || null,
        userId,
      };

      // ✅ Only include gender if a valid value is provided (otherwise mongoose will use default)
      if (normalizedGender !== undefined) {
        createData.gender = normalizedGender;
      }

      subscribe = await Subscribe.create(createData);

      isNewApplication = true;
      console.log("✅ New Application Submitted Successfully:", subscribe._id);
    }

    // ✅ Send email notification to admin only for NEW applications (don't await - send in background)
    if (isNewApplication) {
      sendApplicationNotification({
        _id: subscribe._id,
        userId,
        firstName,
        lastName,
        email,
        phone,
        whatsapp,
        country,
        gender,
        age,
        skillLevel,
        hasHeliskiExp,
        numPeople,
        numHellDays,
        preferredDates,
        preferredDestinations,
        readiness,
        specialNotes,
      }).then((emailResult) => {
        if (emailResult.success) {
          console.log("📧 Email notification sent successfully");
        } else {
          console.log("⚠️ Email notification failed but application was saved");
        }
      });
    } else {
      console.log("📝 Application updated - no new email notification sent");
    }

    // ✅ Do NOT send email here - email will only be sent when payment is completed
    // Payment handlers (captureSubscribeOrder, handleSubscribeCryptoWebhook) will send confirmation email
    // This ensures only ONE email is sent: when payment is successfully completed
    console.log("📧 Email will be sent only when payment is completed");
    const customerEmailResult = { success: true, message: "Email will be sent on payment completion" };

    res.status(201).json({
      success: true,
      message: isNewApplication
        ? "Application submitted successfully!"
        : "Application updated successfully!",
      data: {
        subscribeId: subscribe._id,
        status: subscribe.status,
        paymentStatus: subscribe.paymentStatus,
        subscribeStatus: subscribe.subscribeStatus,
        email: subscribe.email,
        isNewApplication,
      },
      customerEmailSent: customerEmailResult.success,
    });
  } catch (err) {
    console.error("❌ Submit Application Error:", err);

    // ✅ Handle validation errors
    if (err.name === "ValidationError") {
      const errors = Object.values(err.errors).map((error) => error.message);
      return res.status(400).json({
        success: false,
        error: errors.join(", "),
      });
    }

    // ✅ Handle duplicate key error (shouldn't happen with update logic, but just in case)
    if (err.code === 11000) {
      return res.status(400).json({
        success: false,
        error: "An application with this email already exists",
      });
    }

    res.status(500).json({
      success: false,
      error: err.message || "Failed to submit application",
    });
  }
};

// ✅ Activate subscription after successful payment
exports.activateSubscription = async (req, res) => {
  try {
    const { subscribeId } = req.body;

    if (!subscribeId) {
      return res.status(400).json({
        success: false,
        error: "Subscription ID is required",
      });
    }

    const subscription = await Subscribe.findById(subscribeId);

    if (!subscription) {
      return res.status(404).json({
        success: false,
        error: "Subscription not found",
      });
    }

    // Activate subscription for one year
    await subscription.activateSubscription();

    console.log("✅ Subscription Activated:", subscription._id);

    res.status(200).json({
      success: true,
      message: "Subscription activated successfully for one year!",
      data: {
        subscribeId: subscription._id,
        subscribeStatus: subscription.subscribeStatus,
        subscriptionStartDate: subscription.subscriptionStartDate,
        subscriptionEndDate: subscription.subscriptionEndDate,
        daysRemaining: subscription.daysRemaining,
      },
    });
  } catch (err) {
    console.error("❌ Activate Subscription Error:", err);
    res.status(500).json({
      success: false,
      error: err.message || "Failed to activate subscription",
    });
  }
};

// ✅ Check subscription status
exports.checkSubscriptionStatus = async (req, res) => {
  try {
    const { email } = req.params;

    if (!email) {
      return res.status(400).json({
        success: false,
        error: "Email is required",
      });
    }

    const subscription = await Subscribe.findOne({ email });

    if (!subscription) {
      return res.status(404).json({
        success: false,
        error: "No subscription found for this email",
      });
    }

    const isValid = subscription.isSubscriptionValid();

    res.status(200).json({
      success: true,
      data: {
        subscribeId: subscription._id,
        subscribeStatus: subscription.subscribeStatus,
        status: subscription.status,
        subscriptionStartDate: subscription.subscriptionStartDate,
        subscriptionEndDate: subscription.subscriptionEndDate,
        daysRemaining: subscription.daysRemaining,
        isExpired: subscription.isExpired,
        isValid: isValid,
      },
    });
  } catch (err) {
    console.error("❌ Check Subscription Status Error:", err);
    res.status(500).json({
      success: false,
      error: err.message || "Failed to check subscription status",
    });
  }
};

// ✅ Cron job function to expire old subscriptions
exports.expireOldSubscriptions = async (req, res) => {
  try {
    const result = await Subscribe.expireOldSubscriptions();

    res.status(200).json({
      success: true,
      message: `Expired ${result.modifiedCount} old subscriptions`,
      data: result,
    });
  } catch (err) {
    console.error("❌ Expire Old Subscriptions Error:", err);
    res.status(500).json({
      success: false,
      error: err.message || "Failed to expire old subscriptions",
    });
  }
};

// ✅ Get all active subscriptions
exports.getActiveSubscriptions = async (req, res) => {
  try {
    const activeSubscriptions = await Subscribe.find({
      subscribeStatus: "active",
      subscriptionEndDate: { $gt: new Date() },
    }).sort({ subscriptionEndDate: 1 });

    res.status(200).json({
      success: true,
      count: activeSubscriptions.length,
      data: activeSubscriptions.map((sub) => ({
        subscribeId: sub._id,
        email: sub.email,
        firstName: sub.firstName,
        lastName: sub.lastName,
        subscriptionStartDate: sub.subscriptionStartDate,
        subscriptionEndDate: sub.subscriptionEndDate,
        daysRemaining: sub.daysRemaining,
        isExpired: sub.isExpired,
      })),
    });
  } catch (err) {
    console.error("❌ Get Active Subscriptions Error:", err);
    res.status(500).json({
      success: false,
      error: err.message || "Failed to get active subscriptions",
    });
  }
};

// ✅ CREATE SUBSCRIBE PAYPAL ORDER
exports.createSubscribeOrder = async (req, res) => {
  try {
    const { amount, userId, subscribeId } = req.body;
    console.log("➡️ Create Subscribe Order Request Body:", req.body);

    // ✅ Verify Subscribe application existence
    const subscribe = await Subscribe.findById(subscribeId);
    if (!subscribe)
      return res
        .status(404)
        .json({ error: "Subscription application not found" });

    // ✅ Create PayPal order
    const request = new paypal.orders.OrdersCreateRequest();
    request.prefer("return=representation");
    request.requestBody({
      intent: "CAPTURE",
      purchase_units: [
        {
          amount: {
            currency_code: "USD",
            value: amount.toString(),
          },
          description: `Application Fee for Last-Minute Heliski Deals - ${subscribe.firstName} ${subscribe.lastName}`,
        },
      ],
      application_context: {
        brand_name: "Solo Heli-Ski Deals",
        landing_page: "LOGIN",
        user_action: "PAY_NOW",
        return_url: `${Success}?type=subscription&subscribeId=${subscribeId}`,
        cancel_url: `${Cancel}?type=subscription&subscribeId=${subscribeId}`,
      },
    });

    const order = await client.execute(request);
    console.log("✅ PayPal Subscribe Order Created:", order.result);

    // ✅ Update Subscribe record with payment info
    subscribe.paymentMethod = "PAYPAL";
    subscribe.payableAmount = parseFloat(amount);
    subscribe.transactionId = order.result.id;
    subscribe.paymentStatus = order.result.status || "CREATED";
    subscribe.paymentData = order.result; // Store full PayPal order response
    await subscribe.save();

    const approveLink = order.result.links.find(
      (link) => link.rel === "approve"
    )?.href;

    res.status(201).json({
      success: true,
      orderId: order.result.id,
      approveLink,
      message: "PayPal subscribe order created successfully",
    });
  } catch (err) {
    console.error("❌ PayPal Create Subscribe Order Error:", err);
    res.status(500).json({
      error: err.message || "Failed to create PayPal subscribe order",
    });
  }
};

// ✅ Email template function for failed payment (booking or subscription)
const generateFailedPaymentEmail = (firstName, type = "booking") => {
  const contactUrl = `${
    process.env.FRONTEND_URL || "https://soloheliski.com"
  }/contact`;
  const bookingType = type === "subscription" ? "Subscription" : "Booking";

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
          background-color: #f5f5f5;
        }
        .container {
          background: white;
          border-radius: 10px;
          overflow: hidden;
          box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }
        .header {
          background: #D9D9D9;
          color: white;
          padding: 40px 30px;
          text-align: center;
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
          padding: 40px 30px;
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
        .reason-list {
          list-style: none;
          padding: 0;
          margin: 20px 0;
        }
        .reason-list li {
          padding: 8px 0;
          border-bottom: 1px solid #e5e7eb;
        }
        .reason-list li:last-child {
          border-bottom: none;
        }
        .action-list {
          list-style: none;
          padding: 0;
          margin: 20px 0;
        }
        .action-list li {
          padding: 8px 0;
          border-bottom: 1px solid #e5e7eb;
        }
        .action-list li:last-child {
          border-bottom: none;
        }
        .signature {
          margin-top: 40px;
          padding-top: 30px;
          border-top: 1px solid #e5e7eb;
        }
        .signature p {
          margin: 8px 0;
          color: #666;
          font-size: 14px;
        }
        .footer {
          background-color: #f9fafb;
          padding: 30px;
          text-align: center;
          color: #666;
          font-size: 12px;
          border-top: 1px solid #e5e7eb;
        }
        .footer p {
          margin: 5px 0;
        }
        .footer a {
          color: #174491;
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
            Hello ${firstName || "there"},
          </div>

          <div class="main-message">
            <p>
              Unfortunately, your recent payment attempt for your SoloHeliSki ${bookingType} was not successful. This may happen if:
            </p>
          </div>

          <ul class="reason-list">
            <li>• Your credit card has expired.</li>
            <li>• Your bank declined the transaction.</li>
            <li>• There are insufficient funds in your account.</li>
          </ul>

          <div class="main-message" style="margin-top: 30px;">
            <p><strong>What to do next:</strong></p>
          </div>

          <ul class="action-list">
            <li>• Try again with the same card.</li>
            <li>• Update your payment method in your account.</li>
            <li>• Contact your bank if you believe this was an error.</li>
          </ul>

          <p style="font-size: 16px; color: #555; line-height: 1.8; margin: 30px 0;">
            We cannot confirm your ${bookingType.toLowerCase()} until a successful payment is completed. Please update your payment details to secure your spot.
          </p>

          <p style="font-size: 16px; color: #555; line-height: 1.8; margin: 30px 0;">
            If you need assistance, our team is here to help, just reply to this email.
          </p>

          <p style="font-size: 16px; color: #555; line-height: 1.8; margin: 30px 0;">
            Thank you,
          </p>

          <div class="signature">
            <p style="margin: 0; color: #333; font-weight: 600;">— The SoloHeliSki Team</p>
            <p style="margin: 8px 0 0 0;">
              <a href="${
                process.env.FRONTEND_URL || "https://soloheliski.com"
              }" style="color: #174491; text-decoration: none; font-weight: 500;">www.soloheliski.com</a>
            </p>
            <p style="margin: 12px 0 0 0; font-size: 13px; color: #666; font-style: italic;">
              The world's largest platform matching solos into exclusive groups for more heli runs.
            </p>
          </div>
        </div>

        <div class="footer">
          <p>© ${new Date().getFullYear()} Solo HeliSki. All rights reserved.</p>
          <p>
            <a href="${
              process.env.FRONTEND_URL || "https://soloheliski.com"
            }">Visit our website</a> | 
            <a href="mailto:${
              process.env.BOOKING_EMAIL || "info@soloheliski.com"
            }">Contact us</a>
          </p>
        </div>
      </div>
    </body>
    </html>
  `;
};

// ✅ Function to send failed payment email
const sendFailedPaymentEmail = async (email, firstName, type = "booking") => {
  try {
    if (!email) {
      console.warn("⚠️ No customer email found, skipping failed payment email");
      return { success: false, error: "No customer email found" };
    }

    const mailOptions = {
      from: `Solo HeliSki <${
        process.env.EMAIL_USER || "noreply@solohéliski.com"
      }>`,
      to: email,
      subject: `Payment Failed – Action Required`,
      html: generateFailedPaymentEmail(firstName, type),
    };

    const result = await transporter.sendMail(mailOptions);
    console.log(`✅ Failed payment email sent successfully for ${type}`);
    return { success: true, messageId: result.messageId };
  } catch (error) {
    console.error(`❌ Failed to send failed payment email for ${type}:`, error);
    return { success: false, error: error.message };
  }
};

// ✅ CAPTURE SUBSCRIBE PAYPAL ORDER
exports.captureSubscribeOrder = async (req, res) => {
  try {
    const { orderId } = req.body;
    if (!orderId) return res.status(400).json({ error: "orderId is required" });

    console.log("➡️ Capturing Subscribe Order:", orderId);

    const request = new paypal.orders.OrdersCaptureRequest(orderId);
    request.requestBody({});

    const capture = await client.execute(request);
    console.log("✅ PayPal Subscribe Capture Result:", capture.result);

    // ✅ Update Subscribe record in DB
    const subscribe = await Subscribe.findOne({ transactionId: orderId });
    if (subscribe) {
      subscribe.paymentStatus = capture.result.status || "COMPLETED";
      subscribe.status = "contacted";
      subscribe.paymentData = capture.result; // Update with capture result
      subscribe.paidAt = new Date();
      subscribe.subscribeStatus = "active"; // Activate subscription
      subscribe.subscriptionStartDate = new Date();

      // Set subscription end date to 1 year from now
      const endDate = new Date();
      endDate.setFullYear(endDate.getFullYear() + 1);
      subscribe.subscriptionEndDate = endDate;

      await subscribe.save();
      console.log("✅ Subscription activated and payment marked as COMPLETED");

      // ✅ Send success confirmation email
      await sendCustomerSubscriptionConfirmation(subscribe.toObject());
    }

    res.status(200).json({
      success: true,
      message: "Subscribe payment captured successfully",
      data: capture.result,
    });
  } catch (err) {
    console.error("❌ PayPal Subscribe Capture Error:", err);
    if (err.response) {
      console.error(
        "📩 PayPal Error Response:",
        JSON.stringify(err.response, null, 2)
      );
    }
    res.status(500).json({
      error: err.message || "Failed to capture PayPal subscribe order",
    });
  }
};

// ✅ CREATE SUBSCRIBE CRYPTO PAYMENT (Coinbase)
exports.createSubscribeCryptoPayment = async (req, res) => {
  try {
    const { amount, userId, subscribeId } = req.body;
    console.log("➡️ Create Subscribe Crypto Order Request Body:", req.body);

    // ✅ Verify Subscribe application existence
    const subscribe = await Subscribe.findById(subscribeId);
    if (!subscribe)
      return res
        .status(404)
        .json({ error: "Subscription application not found" });

    // ✅ Create Coinbase charge
    const chargeData = {
      name: "Last-Minute Heliski Deals Application",
      description: `Application Fee for ${subscribe.firstName} ${subscribe.lastName} - Last-Minute Heliski Deals`,
      local_price: {
        amount: amount.toString(),
        currency: "USD",
      },
      pricing_type: "fixed_price",
      metadata: {
        userId,
        subscribeId,
        type: "subscription",
      },
      redirect_url: `${Success}?type=subscription&subscribeId=${subscribeId}&paymentMethod=crypto`,
      cancel_url: `${Cancel}?type=subscription&subscribeId=${subscribeId}&paymentMethod=crypto`,
    };

    const charge = await Charge.create(chargeData);
    console.log("✅ Coinbase Subscribe Charge Created:", charge);

    const chargeStatus = charge.timeline?.[0]?.status || "CREATED";
    const normalizedStatus =
      chargeStatus === "NEW" ? "CREATED" : chargeStatus.toUpperCase();

    // ✅ Update Subscribe record with crypto payment info
    subscribe.paymentMethod = "CRYPTO";
    subscribe.payableAmount = parseFloat(amount);
    subscribe.transactionId = charge.id;
    subscribe.paymentStatus = normalizedStatus;
    subscribe.paymentData = charge; // Store full Coinbase charge data
    subscribe.cryptoAddress = charge.addresses || {};
    await subscribe.save();

    res.status(201).json({
      success: true,
      chargeId: charge.id,
      hostedUrl: charge.hosted_url,
      message: "Coinbase subscribe order created successfully",
    });
  } catch (err) {
    console.error("❌ Coinbase Create Subscribe Order Error:", err);
    res.status(500).json({
      error: err.message || "Failed to create Coinbase subscribe order",
    });
  }
};

// ✅ HANDLE SUBSCRIBE CRYPTO WEBHOOK
exports.handleSubscribeCryptoWebhook = async (req, res) => {
  const signature = req.headers["x-cc-webhook-signature"];
  const rawBody = req.body;

  try {
    // ✅ Verify Coinbase event signature
    const event = Webhook.verifyEventBody(
      rawBody,
      signature,
      process.env.COINBASE_WEBHOOK_SECRET
    );

    console.log("🔔 Subscribe Crypto webhook received:", event.type);

    // ✅ Process confirmed payments only
    if (event.type === "charge:confirmed") {
      const chargeId = event.data.id;
      const metadata = event.data.metadata || {};
      console.log("✅ Subscribe Payment confirmed for charge:", chargeId);

      // ✅ Update Subscribe record
      const subscribe = await Subscribe.findOneAndUpdate(
        { transactionId: chargeId },
        {
          paymentStatus: "COMPLETED",
          status: "contacted",
          paymentData: event.data, // Update with webhook event data
          paidAt: new Date(),
          subscribeStatus: "active", // Activate subscription
          subscriptionStartDate: new Date(),
          subscriptionEndDate: (() => {
            const endDate = new Date();
            endDate.setFullYear(endDate.getFullYear() + 1);
            return endDate;
          })(),
        },
        { new: true }
      );

      if (subscribe) {
        console.log(
          "💰 Subscribe Payment marked as COMPLETED and subscription activated"
        );

        // ✅ Send success confirmation email
        await sendCustomerSubscriptionConfirmation(subscribe.toObject());
      } else {
        console.warn("⚠️ No matching subscribe record found for:", chargeId);
      }
    }

    res.status(200).send("success");
  } catch (err) {
    console.error(
      "❌ Subscribe Crypto Webhook verification failed:",
      err.message
    );
    res.status(400).send("failure");
  }
};

// ✅ GET SUBSCRIBE PAYMENT STATUS
exports.getSubscribePaymentStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const subscribeId = id;
    const subscribe = await Subscribe.findById(subscribeId);
    if (!subscribe)
      return res.status(404).json({ error: "Subscription not found" });

    res.status(200).json({
      success: true,
      data: {
        paymentStatus: subscribe.paymentStatus,
        paymentMethod: subscribe.paymentMethod,
        payableAmount: subscribe.payableAmount,
        transactionId: subscribe.transactionId,
        paymentData: subscribe.paymentData, // Include detailed payment data
        cryptoAddress: subscribe.cryptoAddress,
        paidAt: subscribe.paidAt,
        status: subscribe.status,
        // ✅ Include subscription data for registration form
        firstName: subscribe.firstName,
        lastName: subscribe.lastName,
        email: subscribe.email,
        phone: subscribe.phone,
      },
    });
  } catch (err) {
    console.error("❌ Get Subscribe Payment Status Error:", err);
    res.status(500).json({
      error: err.message || "Failed to get payment status",
    });
  }
};

// ✅ UPDATE SUBSCRIBE PAYMENT STATUS (Manual update if needed)
exports.updateSubscribePaymentStatus = async (req, res) => {
  try {
    const { subscribeId } = req.params;
    const { paymentStatus, transactionId, paymentMethod, paymentData } =
      req.body;

    const subscribe = await Subscribe.findByIdAndUpdate(
      subscribeId,
      {
        paymentStatus,
        transactionId,
        paymentMethod,
        paymentData, // Allow updating detailed payment data
        ...(paymentStatus === "COMPLETED" && {
          status: "contacted",
          paidAt: new Date(),
        }),
        updatedAt: Date.now(),
      },
      { new: true, runValidators: true }
    );

    if (!subscribe) {
      return res.status(404).json({
        success: false,
        message: "Subscription not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Payment status updated successfully",
      data: subscribe,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

exports.getSubscriberById = async (req, res) => {
  const { userId } = req.body;
  try {
    const subscriber = await Subscribe.findOne({ userId });

    if (!subscriber) {
      return res.status(200).json({
        success: false,
        message: "Subscriber not found",
        isValid: false,
        subscriptionStatus: "not_found",
      });
    }

    // ✅ Check if subscription is valid (active status - payment completed)
    const isValid = subscriber.isSubscriptionValid();
    
    // ✅ Check if subscription has not expired (based on expiry date AND status)
    // This allows cancelled subscriptions to still show deals until expiry date
    // But excludes "inactive" status (payment pending) - no deals shown
    // Note: "cancelled" status means user cancelled but still has access until expiry
    // Note: "inactive" status means payment pending - NO access to deals
    const now = new Date();
    const dateNotExpired = subscriber.subscriptionEndDate 
      ? new Date(subscriber.subscriptionEndDate) > now
      : false;
    
    // ✅ hasNotExpired is true only if date hasn't expired AND status is NOT "inactive"
    // "active" + not expired = show deals ✓
    // "cancelled" + not expired = show deals ✓
    // "inactive" = DON'T show deals ✗ (even if date hasn't expired)
    // "expired" = DON'T show deals ✗
    const hasNotExpired = dateNotExpired && subscriber.subscribeStatus !== "inactive";
    
    // ✅ Determine subscription status for response
    // "active" = payment completed and active
    // "cancelled" = user cancelled but still has access until expiry
    // "inactive" = payment pending (no access)
    // "expired" = subscription expired (no access)
    const subscriptionStatus = isValid
      ? "active"
      : subscriber.isExpired
      ? "expired"
      : subscriber.subscribeStatus; // This will be "cancelled" or "inactive"

    return res.status(200).json({
      success: true,
      isValid: isValid,
      hasNotExpired: hasNotExpired, // New field: true if subscriptionEndDate hasn't passed
      subscriptionStatus: subscriptionStatus,
      isExpired: subscriber.isExpired,
      daysRemaining: subscriber.daysRemaining,
      data: subscriber,
    });
  } catch (error) {
    console.error("❌ getSubscriberById error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Server error",
    });
  }
};

exports.getSubscribers = async (req, res) => {
  try {
    const subscribers = await Subscribe.find();
    res.status(200).json({
      success: true,
      data: subscribers,
    });
  } catch (error) {
    console.error("❌ getSubscribers error:", error);
  }
};

// ✅ Cancel subscription (sets status to cancelled, but keeps expiry date)
exports.cancelSubscription = async (req, res) => {
  try {
    const { subscribeId } = req.body;

    if (!subscribeId) {
      return res.status(400).json({
        success: false,
        message: "Subscription ID is required",
      });
    }

    // Use findByIdAndUpdate with runValidators: false to avoid validation errors
    // on fields that may have old/invalid enum values (like readiness)
    const subscription = await Subscribe.findByIdAndUpdate(
      subscribeId,
      {
        subscribeStatus: "cancelled",
        isAutoRenew: false,
        updatedAt: new Date(),
      },
      {
        new: true, // Return updated document
        runValidators: false, // Skip validation to avoid errors on fields with old enum values
      }
    );

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: "Subscription not found",
      });
    }

    // Set subscribeStatus to cancelled but keep subscriptionEndDate
    // This allows user to still access deals until the subscription expires
    // Note: "inactive" is used for payment pending, "cancelled" is for user-initiated cancellation

    res.status(200).json({
      success: true,
      message: "Subscription cancelled successfully. You will retain access until the subscription expires.",
      data: subscription,
    });
  } catch (error) {
    console.error("❌ Cancel subscription error:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Failed to cancel subscription",
    });
  }
};

// ✅ Export failed payment email function
exports.sendFailedPaymentEmail = sendFailedPaymentEmail;
