const express = require("express");
const router = express.Router();
const {
  createDealBooking,
  getDealBookings,
  getUserDealBookings,
  getDealBookingById,
} = require("../controllers/dealBookingController");

// Deal Booking Routes
router.post("/create", createDealBooking);
router.get("/all", getDealBookings);
router.get("/user/:userId", getUserDealBookings);
// Get deal booking by ID (must come after all other specific routes)
router.get("/:id", getDealBookingById);

module.exports = router;
