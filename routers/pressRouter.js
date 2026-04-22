const express = require("express");
const router = express.Router();
const { submitMediaInquiry, unsubscribeFromEmails } = require("../controllers/pressController");

router.post("/", submitMediaInquiry);
router.get("/unsubscribe", unsubscribeFromEmails);

module.exports = router;
