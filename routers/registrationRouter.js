const express = require("express");
const router = express.Router();
const {
  submitRegistrationForm,
  getRegistrationByUserId,
  getRegistrationById,
  getAllRegistrations,
  updateRegistrationForm,
} = require("../controllers/registrationController");

// Submit registration form
router.post("/", submitRegistrationForm);

// Get registration by user ID (must come before /:id route)
router.get("/user/:userId", getRegistrationByUserId);

// Get all registrations (admin) - must come before /:id route
router.get("/", getAllRegistrations);

// Update registration form (admin) - must come before /:id route
router.put("/:id", updateRegistrationForm);

// Get registration by ID (must come last)
router.get("/:id", getRegistrationById);

module.exports = router;

