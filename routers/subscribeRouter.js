const express = require("express");
const router = express.Router();
const subscribeController = require("../controllers/subscribeController");

router.post("/payment/paypal/create", subscribeController.createSubscribeOrder);
router.post(
  "/payment/paypal/capture",
  subscribeController.captureSubscribeOrder
);
router.post(
  "/payment/crypto/create",
  subscribeController.createSubscribeCryptoPayment
);
router.post(
  "/payment/crypto/webhook",
  subscribeController.handleSubscribeCryptoWebhook
);
router.get(
  "/:id/payment/status",
  subscribeController.getSubscribePaymentStatus
);
router.patch(
  "/:id/payment/status",
  subscribeController.updateSubscribePaymentStatus
);
router.post("/subscribe", subscribeController.submitApplication);
router.post("/subscribe/getById", subscribeController.getSubscriberById);
router.get("/status/:email", subscribeController.checkSubscriptionStatus);
router.post("/activate", subscribeController.activateSubscription);
router.post("/expire-old", subscribeController.expireOldSubscriptions);
router.get("/active", subscribeController.getActiveSubscriptions);
router.get("/all-subscribers", subscribeController.getSubscribers);
router.post("/subscribe/cancel", subscribeController.cancelSubscription);

module.exports = router;
