const express = require("express");
const router = express.Router();
const {
  submitWaiverAgreement,
  getWaiverByRegistrationId,
  getAllWaivers,
} = require("../controllers/waiverController");

// Submit waiver agreement
router.post("/", submitWaiverAgreement);

// Get waiver by registration ID
router.get("/registration/:registrationId", getWaiverByRegistrationId);

// Get all waivers (admin)
router.get("/", getAllWaivers);

module.exports = router;

