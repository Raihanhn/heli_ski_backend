const paypal = require("@paypal/checkout-server-sdk");
const client = require("../config/paypal");
const Payment = require("../models/paymentModel");
const Trip = require("../models/tripModel");
const Deal = require("../models/dealModel");
const Deal_Booking = require("../models/dealBookingModel");
const Booking = require("../models/bookingModel");
const User = require("../models/userModel");
const { sendCustomerBookingConfirmation } = require("./bookingController");
const {
  sendCustomerDealBookingConfirmation,
} = require("./dealBookingController");
const Success = process.env.SUCCESS_URL;
const Cancel = process.env.CANCEL_URL;

exports.createOrder = async (req, res) => {
  try {
    const { amount, userId, tripId, weekId, bookingId } = req.body;
    const trip = await Trip.findById(tripId);
    if (!trip) return res.status(404).json({ error: "Trip not found" });

    const week = trip.weeks.id(weekId);
    if (!week) return res.status(404).json({ error: "Week not found in trip" });

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ error: "Booking not found" });
    }

    const request = new paypal.orders.OrdersCreateRequest();
    request.prefer("return=representation");

    const returnUrl = `${process.env.SUCCESS_URL}?type=trip&bookingId=${bookingId}`;
    const cancelUrl = `${process.env.CANCEL_URL}?type=trip&bookingId=${bookingId}`;

    request.requestBody({
      intent: "CAPTURE",
      purchase_units: [
        {
          amount: {
            currency_code: "USD",
            value: amount.toString(),
          },
          description: `Booking for ${trip.destination || "Trip"} - Week ${
            week.weekName || ""
          }`,
          custom_id: bookingId,
        },
      ],
      application_context: {
        brand_name: "Solo Heli-Ski",
        landing_page: "LOGIN",
        user_action: "PAY_NOW",
        return_url: returnUrl,
        cancel_url: cancelUrl,
      },
    });

    const order = await client.execute(request);

    booking.paymentStatus = order.result.status;
    booking.orderId = order.result.id;
    await booking.save();

    const payment = await Payment.create({
      user: userId,
      trip: tripId,
      week: week._id,
      booking: booking._id,
      orderId: order.result.id,
      amount: parseFloat(amount),
      status: order.result.status || "CREATED",
      currency: "USD",
      paymentMethod: "PAYPAL",
    });

    const approveLink = order.result.links.find(
      (link) => link.rel === "approve"
    )?.href;

    res.status(201).json({
      success: true,
      orderId: order.result.id,
      approveLink,
      bookingId: booking._id,
      message: "PayPal order created successfully",
    });
  } catch (err) {
    console.error("❌ PayPal Create Order Error:", err);
    res
      .status(500)
      .json({ error: err.message || "Failed to create PayPal order" });
  }
};

exports.captureOrder = async (req, res) => {
  try {
    const { orderId } = req.body;
    if (!orderId) return res.status(400).json({ error: "orderId is required" });

    console.log("➡️ Capturing Order:", orderId);

    const existingPayment = await Payment.findOne({ orderId });
    if (existingPayment && existingPayment.status === "COMPLETED") {
      console.log("⚠️ Payment already captured for order:", orderId);
      return res.status(200).json({
        success: true,
        message: "Payment already captured",
        data: existingPayment.capturedData,
        bookingId: existingPayment.booking || null,
      });
    }

    const request = new paypal.orders.OrdersCaptureRequest(orderId);
    request.requestBody({});

    const capture = await client.execute(request);

    // 🔹 Update payment record
    const payment = await Payment.findOne({ orderId });
    if (payment) {
      payment.status = "COMPLETED";
      payment.capturedData = capture.result;
      await payment.save();
      console.log("✅ Payment status updated to COMPLETED:", payment._id);
    } else {
      console.warn("⚠️ No payment found for orderId:", orderId);
    }

    // 🔹 Process related booking and send email
    if (payment && payment.booking) {
      const booking = await Booking.findById(payment.booking)
        .populate("user", "name email credits")
        .populate("trip", "destination location weeks");

      if (booking) {
        booking.paymentStatus = "COMPLETED";
        booking.capturedData = capture.result;
        await booking.save();
        console.log("✅ Booking updated to COMPLETED:", booking._id);

        // ✅ Simulate sending booking confirmation email
        try {
          if (booking.trip) {
            const trip = booking.trip;
            const week = trip.weeks?.find(
              (w) => String(w._id) === String(booking.week)
            );
            const user = booking.user
              ? await User.findById(booking.user)
              : null;

            if (week) {
              const creditsInfo = {
                used: booking.creditsUsed || 0,
                newBalance: user?.credits || 0,
                earned: booking.loyaltyCreditsEarned || 0,
              };

              console.log("📧 Sending test booking confirmation email...");
              console.log(user);
              const bookingEmailResult = await sendCustomerBookingConfirmation(
                booking.toObject(),
                trip.toObject(),
                week.toObject(),
                user ? user.toObject() : null,
                creditsInfo
              );

              if (bookingEmailResult.success) {
                console.log(
                  "✅ Test booking confirmation email sent for booking:",
                  booking._id
                );
              } else {
                console.error(
                  "❌ Failed to send test email:",
                  bookingEmailResult.error
                );
              }
            } else {
              console.error(
                "❌ Week not found for booking. Booking week ID:",
                booking.week
              );
            }
          }
        } catch (emailError) {
          console.error("❌ Email sending simulation failed:", emailError);
        }
      } else {
        console.error(
          "❌ Booking not found for payment.booking:",
          payment.booking
        );
      }
    } else {
      console.warn("⚠️ Payment has no associated booking:", payment?._id);
    }

    // ✅ Respond with simulated success
    res.status(200).json({
      success: true,
      message: "✅ [TEST MODE] Payment captured successfully (simulation)",
      data: capture.result,
      bookingId: payment?.booking || null,
    });
  } catch (err) {
    console.error("❌ Test Mode Error:", err);
    res.status(500).json({
      error: err.message || "Failed to simulate PayPal order capture",
    });
  }
};

exports.createDealOrder = async (req, res) => {
  try {
    const { amount, userId, dealId, weekId, bookingId } = req.body;

    const deal = await Deal.findById(dealId);
    if (!deal) return res.status(404).json({ error: "Deal not found" });

    const week = deal.weeks.id(weekId);
    if (!week) return res.status(404).json({ error: "Week not found in deal" });

    const dealBooking = await Deal_Booking.findById(bookingId);
    if (!dealBooking) {
      return res.status(404).json({ error: "Deal booking not found" });
    }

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
          description: `Deal Booking for ${deal.destination || "Deal"} - Week ${
            week.weekName || week._id
          }`,
          custom_id: bookingId,
        },
      ],
      application_context: {
        brand_name: "Solo Heli-Ski",
        landing_page: "LOGIN",
        user_action: "PAY_NOW",
        return_url: `${process.env.SUCCESS_URL}?type=deal&bookingId=${bookingId}`,
        cancel_url: `${process.env.CANCEL_URL}?type=deal&bookingId=${bookingId}`,
      },
    });

    const order = await client.execute(request);

    dealBooking.paymentStatus = order.result.status;
    dealBooking.orderId = order.result.id;
    await dealBooking.save();

    const approveLink = order.result.links.find(
      (link) => link.rel === "approve"
    )?.href;

    res.status(201).json({
      success: true,
      orderId: order.result.id,
      approveLink,
      bookingId: dealBooking._id,
      message: "PayPal deal order created successfully",
    });
  } catch (err) {
    console.error("❌ PayPal Create Deal Order Error:", err);
    res
      .status(500)
      .json({ error: err.message || "Failed to create PayPal deal order" });
  }
};

exports.captureDealOrder = async (req, res) => {
  try {
    const { orderId } = req.body;
    if (!orderId) return res.status(400).json({ error: "orderId is required" });

    const existingBooking = await Deal_Booking.findOne({ orderId });
    if (existingBooking && existingBooking.paymentStatus === "COMPLETED") {
      return res.status(200).json({
        success: true,
        message: "Deal payment already captured",
        data: existingBooking.capturedData,
        dealBooking: existingBooking,
      });
    }

    const request = new paypal.orders.OrdersCaptureRequest(orderId);
    request.requestBody({});

    const capture = await client.execute(request);

    const dealBooking = await Deal_Booking.findOne({ orderId })
      .populate("user", "name email credits")
      .populate("deal", "destination location weeks");

    if (dealBooking) {
      dealBooking.paymentStatus = "COMPLETED";
      dealBooking.capturedData = capture.result;
      await dealBooking.save();

      // ✅ Send deal booking confirmation email after payment is captured
      try {
        if (dealBooking.deal) {
          const deal = dealBooking.deal;
          const week = deal.weeks?.find(
            (w) => String(w._id) === String(dealBooking.week)
          );
          const user = dealBooking.user
            ? await User.findById(dealBooking.user)
            : null;

          if (week) {
            const creditsInfo = {
              used: dealBooking.creditsUsed || 0,
              newBalance: user?.credits || 0,
              earned: 0,
            };

            const bookingEmailResult =
              await sendCustomerDealBookingConfirmation(
                dealBooking.toObject(),
                deal.toObject(),
                week.toObject(),
                user ? user.toObject() : null,
                creditsInfo
              );

            if (bookingEmailResult.success) {
              console.log(
                "✅ Deal booking confirmation email sent successfully for booking:",
                dealBooking._id
              );
            } else {
              console.error(
                "❌ Failed to send deal booking confirmation email:",
                bookingEmailResult.error
              );
            }
          } else {
            console.error(
              "❌ Week not found for deal booking. Booking week ID:",
              dealBooking.week
            );
          }
        }
      } catch (emailError) {
        console.error(
          "❌ Error sending deal booking confirmation email:",
          emailError
        );
        // Don't fail the payment capture if email fails
      }
    } else {
      console.log("⚠️ Deal booking not found for orderId:", orderId);
    }

    res.status(200).json({
      success: true,
      message: "Deal payment captured successfully",
      data: capture.result,
      dealBooking,
    });
  } catch (err) {
    console.error("❌ PayPal Deal Capture Error:", err);
    if (err.response) {
      console.error(
        "📩 PayPal Error Response:",
        JSON.stringify(err.response, null, 2)
      );
    }

    res
      .status(500)
      .json({ error: err.message || "Failed to capture PayPal deal order" });
  }
};
