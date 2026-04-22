const express = require("express");
const router = express.Router();
const { createPartnership } = require("../controllers/partnershipController");

// POST /api/partnership
router.post("/", createPartnership);

module.exports = router;
