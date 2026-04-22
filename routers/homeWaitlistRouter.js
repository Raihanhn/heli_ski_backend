const express = require("express");
const router = express.Router();
const {
  createHomeWaitlist,
  getHomeWaitlists,
} = require("../controllers/homeWaitlistController");

// POST → submit waitlist form
router.post("/", createHomeWaitlist);

// GET → view all waitlist submissions (admin use)
router.get("/", getHomeWaitlists);

module.exports = router;
