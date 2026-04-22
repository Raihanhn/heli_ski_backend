const coinbase = require("coinbase-commerce-node");
const Deal_Booking = require("../models/dealBookingModel");
const Deal = require("../models/dealModel");
const Trip = require("../models/tripModel");
const Booking = require("../models/bookingModel");
const Payment = require("../models/paymentModel");
const Subscribe = require("../models/subscribeModel");
const User = require("../models/userModel");

const { resources, Webhook } = coinbase;
const { Charge } = resources;

const Success = process.env.SUCCESS_URL;
const Cancel = process.env.CANCEL_URL;


exports.createDealCryptoPayment = async (req, res) => {
  let bookingId; 
  
  try {
    const { amount, userId, dealId, weekId, bookingId: reqBookingId } = req.body;
    bookingId = reqBookingId; 
    console.log("➡️ Create Deal Crypto Order Request Body:", req.body);

    
    if (!amount || !dealId || !weekId || !bookingId) {
      console.error("❌ Missing required parameters:", { amount, dealId, weekId, bookingId });
      return res.status(400).json({ error: "Missing required parameters" });
    }

    
    if (!process.env.COINBASE_API_KEY) {
      console.error("❌ Missing COINBASE_API_KEY environment variable");
      return res.status(500).json({ error: "Coinbase API key not configured" });
    }

    if (!process.env.SUCCESS_URL || !process.env.CANCEL_URL) {
      console.error("❌ Missing SUCCESS_URL or CANCEL_URL environment variables");
      return res.status(500).json({ error: "Payment URLs not configured" });
    }

    
    const ipAddress =
      req.ip ||
      req.connection.remoteAddress ||
      req.socket.remoteAddress ||
      (req.connection.socket ? req.connection.socket.remoteAddress : null) ||
      req.headers["x-forwarded-for"]?.split(",")[0]?.trim() ||
      req.headers["x-real-ip"] ||
      "Unknown";

    console.log("🔗 Deal Crypto Payment IP Address:", ipAddress);

    
    const deal = await Deal.findById(dealId);
    if (!deal) return res.status(404).json({ error: "Deal not found" });

    const week = deal.weeks.id(weekId);
    if (!week) return res.status(404).json({ error: "Week not found in deal" });

    
    const dealBooking = await Deal_Booking.findById(bookingId);
    if (!dealBooking) {
      console.log("❌ Deal booking not found for ID:", bookingId);
      return res.status(404).json({ error: "Deal booking not found" });
    }
    
    console.log("✅ Deal booking found:", {
      id: dealBooking._id,
      deal: dealBooking.deal,
      week: dealBooking.week,
      amount: dealBooking.amount,
      paymentStatus: dealBooking.paymentStatus
    });

    
    const chargeData = {
      name: deal.destination || "Deal Booking",
      description: `Booking for ${deal.destination || "Deal"} - Week ${
        week.weekName || week._id
      }`,
      local_price: {
        amount: amount.toString(),
        currency: "USD",
      },
      pricing_type: "fixed_price",
      metadata: {
        userId: userId || null,
        dealId,
        weekId,
        bookingId,
        type: "deal",
      },
      redirect_url: `${process.env.SUCCESS_URL}?type=deal&bookingId=${bookingId}&paymentMethod=crypto`,
      cancel_url: `${process.env.CANCEL_URL}?type=deal&bookingId=${bookingId}&paymentMethod=crypto`,
    };

    console.log("🔗 Creating Coinbase charge with data:", chargeData);

    
    let charge;
    let retryCount = 0;
    const maxRetries = 3;
    
    while (retryCount < maxRetries) {
      try {
        charge = await Promise.race([
          Charge.create(chargeData),
          new Promise((_, reject) => 
            setTimeout(() => reject(new Error('Coinbase API timeout after 30 seconds')), 30000)
          )
        ]);
        break; 
      } catch (retryError) {
        retryCount++;
        console.log(`❌ Coinbase API attempt ${retryCount} failed:`, retryError.message);
        
        if (retryCount >= maxRetries) {
          throw retryError; 
        }
        
        
        const waitTime = Math.pow(2, retryCount) * 1000; 
        console.log(`⏳ Retrying in ${waitTime}ms...`);
        await new Promise(resolve => setTimeout(resolve, waitTime));
      }
    }
    
    console.log("✅ Coinbase Deal Charge Created:", charge);

    
    try {
      dealBooking.paymentStatus = "CREATED";
      dealBooking.orderId = charge.id;
      dealBooking.updatedAt = new Date();
      await dealBooking.save();
      
      console.log("✅ Deal booking updated with crypto order ID:", dealBooking.orderId);
    } catch (updateError) {
      console.error("❌ Failed to update deal booking:", updateError);
      throw new Error("Failed to update deal booking with payment details");
    }

    res.status(201).json({
      success: true,
      chargeId: charge.id,
      hostedUrl: charge.hosted_url,
      bookingId: dealBooking._id,
      message: "Coinbase deal order created successfully",
    });
  } catch (err) {
    console.error("❌ Coinbase Create Deal Order Error:", err);
    console.error("❌ Error details:", {
      message: err.message,
      stack: err.stack,
      name: err.name,
      code: err.code
    });

    
    let errorMessage = "Failed to create Coinbase deal order";
    if (err.code === 'ETIMEDOUT' || err.message.includes('timeout')) {
      errorMessage = "Coinbase API timeout - please try again";
    } else if (err.message.includes('Coinbase API timeout')) {
      errorMessage = "Coinbase API timeout - please try again";
    } else if (err.code === 'ENOTFOUND' || err.code === 'ECONNREFUSED') {
      errorMessage = "Unable to connect to Coinbase - please check your internet connection";
    }

    
    try {
      if (bookingId) {
        const dealBooking = await Deal_Booking.findById(bookingId);
        if (dealBooking) {
          dealBooking.paymentStatus = "FAILED";
          dealBooking.updatedAt = new Date();
          await dealBooking.save();
          console.log("✅ Deal booking status updated to FAILED");
        }
      }
    } catch (updateError) {
      console.error("❌ Failed to update deal booking status:", updateError);
    }

    res.status(500).json({
      error: errorMessage,
      details: process.env.NODE_ENV === 'development' ? err.stack : undefined
    });
  }
};


exports.handleCryptoWebhook = async (req, res) => {
  const signature = req.headers["x-cc-webhook-signature"];
  const rawBody = req.body;

  try {
    
    const event = Webhook.verifyEventBody(
      rawBody,
      signature,
      process.env.COINBASE_WEBHOOK_SECRET
    );

    console.log("🔔 Coinbase webhook received:", event.type);

    
    if (event.type === "charge:confirmed") {
      const chargeId = event.data.id;
      const metadata = event.data.metadata || {};
      const paymentType = metadata.type || "trip"; 
      console.log(
        "✅ Payment confirmed for charge:",
        chargeId,
        "Type:",
        paymentType
      );

      let updated = null;

      if (paymentType === "subscription") {
        
        updated = await Subscribe.findOneAndUpdate(
          { transactionId: chargeId },
          {
            paymentStatus: "COMPLETED",
            status: "contacted",
            paymentData: event.data,
            paidAt: new Date(),
            subscribeStatus: "active",
            subscriptionStartDate: new Date(),
            subscriptionEndDate: (() => {
              const endDate = new Date();
              endDate.setFullYear(endDate.getFullYear() + 1);
              return endDate;
            })(),
          },
          { new: true }
        );

        if (updated) {
          console.log("💰 Subscription marked as COMPLETED and activated");
        }
      } else if (paymentType === "deal") {
        
        updated = await Deal_Booking.findOneAndUpdate(
          { orderId: chargeId },
          {
            paymentStatus: "COMPLETED",
            capturedData: event.data,
          },
          { new: true }
        );

        if (updated) {
          console.log("💰 Deal booking marked as COMPLETED");
          
        }
      } else {
        
        updated = await Payment.findOneAndUpdate(
          { orderId: chargeId },
          {
            status: "COMPLETED",
            capturedData: event.data,
          },
          { new: true }
        ).populate("booking");

        if (updated && updated.booking) {
          console.log("💰 Trip payment marked as COMPLETED");

          
          const booking = await Booking.findById(updated.booking);
          if (booking) {
            booking.paymentStatus = "COMPLETED";
            booking.capturedData = event.data;
            await booking.save();
            console.log("✅ Booking status updated to COMPLETED:", booking._id);
            
          } else {
            console.error("❌ Booking not found for payment.booking:", updated.booking);
          }
        }
      }

      if (!updated) {
        console.warn("⚠️ No matching payment record found for:", chargeId);
      }
    }

    res.status(200).send("success");
  } catch (err) {
    console.error("❌ Coinbase Webhook verification failed:", err.message);
    res.status(400).send("failure");
  }
};


exports.createCryptoPayment = async (req, res) => {
  try {
    const { amount, userId, tripId, weekId, bookingId } = req.body; 
    console.log("➡️ Create Crypto Order Request Body:", req.body);

    
    const ipAddress =
      req.ip ||
      req.connection.remoteAddress ||
      req.socket.remoteAddress ||
      (req.connection.socket ? req.connection.socket.remoteAddress : null) ||
      req.headers["x-forwarded-for"]?.split(",")[0]?.trim() ||
      req.headers["x-real-ip"] ||
      "Unknown";

    console.log("🔗 Crypto Payment IP Address:", ipAddress);

    
    const trip = await Trip.findById(tripId);
    if (!trip) return res.status(404).json({ error: "Trip not found" });

    const week = trip.weeks.id(weekId);
    if (!week) return res.status(404).json({ error: "Week not found in trip" });

    
    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ error: "Booking not found" });
    }

    
    const chargeData = {
      name: trip.destination || "Trip Booking",
      description: `Booking for ${trip.destination || "Trip"} - Week ${
        week.weekName || ""
      }`,
      local_price: {
        amount: amount.toString(),
        currency: "USD",
      },
      pricing_type: "fixed_price",
      metadata: {
        userId: userId || null,
        tripId,
        weekId,
        bookingId,
        type: "trip",
      },
      redirect_url: `${process.env.SUCCESS_URL}?type=trip&bookingId=${bookingId}&paymentMethod=crypto`,
      cancel_url: `${process.env.CANCEL_URL}?type=trip&bookingId=${bookingId}&paymentMethod=crypto`,
    };

    const charge = await Charge.create(chargeData);
    console.log("✅ Coinbase Charge Created:", charge);

    
    booking.paymentStatus = "CREATED";
    booking.orderId = charge.id;
    booking.updatedAt = new Date();
    await booking.save();

    console.log("✅ Booking updated with crypto order ID:", booking.orderId);

    
    await Payment.create({
      user: userId,
      trip: tripId,
      week: week._id,
      booking: bookingId,
      orderId: charge.id,
      amount: parseFloat(amount),
      status: "CREATED",
      currency: "USD",
      paymentMethod: "COINBASE",
    });

    res.status(201).json({
      success: true,
      chargeId: charge.id,
      hostedUrl: charge.hosted_url,
      bookingId: booking._id,
      message: "Coinbase order created successfully",
    });
  } catch (err) {
    console.error("❌ Coinbase Create Order Error:", err);

    
    try {
      if (bookingId) {
        const booking = await Booking.findById(bookingId);
        if (booking) {
          booking.paymentStatus = "FAILED";
          booking.updatedAt = new Date();
          await booking.save();
        }
      }
    } catch (updateError) {
      console.error("❌ Failed to update booking status:", updateError);
    }

    res.status(500).json({
      error: err.message || "Failed to create Coinbase order",
    });
  }
};
