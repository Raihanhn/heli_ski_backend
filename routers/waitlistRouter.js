const express = require("express");
const {
  addToWaitlist,
  getWaitlist,
} = require("../controllers/waitlistController");
// const {authMiddleware}  = require("../middlewares/authMiddleware");

const router = express.Router();

router.post("/",  addToWaitlist);
router.get("/", getWaitlist);

module.exports = router;
