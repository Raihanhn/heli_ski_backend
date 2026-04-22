const express = require("express");
const {
  createCryptoPayment,
  handleCryptoWebhook,
  createDealCryptoPayment,
} = require("../controllers/cryptoController");

const router = express.Router();

// ✅ Create Coinbase payment
router.post("/create-payment", createCryptoPayment);
router.post("/create-deal-order", createDealCryptoPayment);

// ✅ Webhook (must use raw body)
router.post(
  "/webhook",
  express.raw({ type: "application/json" }),
  handleCryptoWebhook
);

module.exports = router;
