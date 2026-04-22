// routes/paymentRoutes.js
const express = require("express");
const router = express.Router();
const {
  createOrder,
  captureOrder,
  createDealOrder,
  captureDealOrder,
} = require("../controllers/paypalController");

router.post("/create-order", createOrder);
router.post("/capture-order", captureOrder);
// Deal payment routes
router.post("/create-deal-order", createDealOrder);
router.post("/capture-deal-order", captureDealOrder);

module.exports = router;
