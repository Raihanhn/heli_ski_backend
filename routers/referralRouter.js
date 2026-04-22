// routes/referralRoutes.js
const express = require("express");
const {
  getReferrals,
  createReferral,
  updateReferral,
  deleteReferral,
} = require("../controllers/referralController");

const router = express.Router();

// @route GET /api/referrals
router.get("/", getReferrals);

// @route POST /api/referrals
router.post("/", createReferral);

// @route PUT /api/referrals/:id
router.put("/:id", updateReferral);

// @route DELETE /api/referrals/:id
router.delete("/:id", deleteReferral);

module.exports = router;
