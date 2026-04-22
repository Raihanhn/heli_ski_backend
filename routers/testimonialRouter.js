const express = require("express");
const router = express.Router();
const {
  createTestimonial,
  getTestimonials,
  updateTestimonial,
  deleteTestimonial,
  getTestimonialById,
  reorderTestimonials,
} = require("../controllers/testimonialController");
const uploadMiddleware = require("../middlewares/uploadMiddleware");

// Public routes
router.get("/all", getTestimonials);
router.get("/:id", getTestimonialById);
router.post("/create", uploadMiddleware.single("image"), createTestimonial);
router.put("/update/:id", uploadMiddleware.single("image"), updateTestimonial);
router.delete("/delete/:id", deleteTestimonial);
router.put("/reorder", reorderTestimonials);

module.exports = router;
