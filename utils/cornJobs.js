// utils/cronJobs.js
const cron = require("node-cron");
const Subscribe = require("../models/subscribeModel");

// Run every day at midnight to check for expired subscriptions
cron.schedule("0 0 * * *", async () => {
  try {
    console.log("🕒 Running subscription expiry cron job...");
    await Subscribe.expireOldSubscriptions();
    console.log("✅ Subscription expiry cron job completed");
  } catch (error) {
    console.error("❌ Subscription expiry cron job failed:", error);
  }
});
