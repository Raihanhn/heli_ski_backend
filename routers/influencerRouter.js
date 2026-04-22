const express = require("express");
const router = express.Router();
const {
  submitInfluencerApplication,
} = require("../controllers/influencerController");
const uploadMiddleware = require("../middlewares/uploadMiddleware");

router.post(
  "/",
  uploadMiddleware.single("analytics"),
  submitInfluencerApplication
);

module.exports = router;
