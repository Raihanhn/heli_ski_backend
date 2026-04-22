const express = require("express");
const router = express.Router();
const uploadMiddleware = require("../middlewares/uploadMiddleware");
const { submitJobApplication } = require("../controllers/workWithUsController");

router.post(
  "/",
  uploadMiddleware.fields([
    { name: "resume", maxCount: 1 },
    { name: "coverLetter", maxCount: 1 },
  ]),
  submitJobApplication
);

module.exports = router;
