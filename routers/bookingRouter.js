const express = require("express");
const router = express.Router();
const {
  createBooking,
  getBookings,
  getBookingById,
} = require("../controllers/bookingController");

// User creates a booking
router.post("/book", createBooking);

// Admin gets all bookings (must come before /:id route)
router.get("/", getBookings);

// Get booking by ID
router.get("/:id", getBookingById);

module.exports = router;
