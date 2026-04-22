const express = require("express");
const multer = require("multer");
const uploadMiddleware = require("../middlewares/uploadMiddleware");
const {
  createDeal,
  getDeals,
  updateDeal,
  deleteDeal,
  getDealById,
  getDealBySlugOrId,
  toggleCancelled,
  toggleSoldout,
  toggleDisplay,
  addWeek,
  updateWeek,
  deleteWeek,
  reorderDeals,
} = require("../controllers/dealController");

const router = express.Router();

// Error handler wrapper for multer
const handleMulterError = (err, req, res, next) => {
  if (err) {
    console.error("=== Upload Middleware Error ===");
    console.error("Error:", err);
    console.error("Error message:", err.message);
    console.error("Error code:", err.code);
    console.error("Error stack:", err.stack);
    
    // Multer errors
    if (err instanceof multer.MulterError) {
      let message = err.message || "File upload error";
      
      // Handle specific multer errors
      if (err.code === "LIMIT_FILE_SIZE") {
        message = "File size too large. Maximum file size is 10MB. Please compress your image or use a smaller file.";
      } else if (err.code === "LIMIT_FILE_COUNT") {
        message = "Too many files. Please reduce the number of files.";
      } else if (err.code === "LIMIT_UNEXPECTED_FILE") {
        message = "Unexpected file field. Please check your file upload fields.";
      }
      
      return res.status(400).json({
        success: false,
        message,
      });
    }
    
    // Cloudinary errors (file size too large)
    if (err.message && err.message.includes("File size too large")) {
      return res.status(400).json({
        success: false,
        message: "File size too large. Maximum file size is 10MB (Cloudinary free plan limit). Please compress your image or use a smaller file.",
      });
    }
    
    // Other errors
    return res.status(500).json({
      success: false,
      message: err.message || "File upload error",
    });
  }
  next();
};

router.post(
  "/add",
  (req, res, next) => {
    console.log("=== Deal Router - /add route hit ===");
    next();
  },
  uploadMiddleware.fields([
    { name: "photos", maxCount: 10 },
    { name: "videos", maxCount: 5 },
    { name: "gallery", maxCount: 10 }, // ✅ Added gallery field
  ]),
  handleMulterError,
  createDeal
);

// For updating deals
router.put(
  "/:id",
  uploadMiddleware.fields([
    { name: "photos", maxCount: 10 },
    { name: "videos", maxCount: 5 },
    { name: "gallery", maxCount: 10 }, // ✅ Added gallery field
  ]),
  updateDeal
);

router.get("/", getDeals);
router.delete("/:id", deleteDeal);
router.post("/reorder", reorderDeals);
router.post("/:id/toggle-cancelled", toggleCancelled);
router.post("/:id/toggle-soldout", toggleSoldout);
router.post("/:id/toggle-display", toggleDisplay);

// ============================
// Week Management Routes
// ============================
router.post("/:id/weeks", addWeek);
router.put("/:id/weeks/:weekId", updateWeek);
router.delete("/:id/weeks/:weekId", deleteWeek);

// 🔍 Get Deal by Slug or ID (should be last to avoid conflicts with other routes)
router.get("/:slugOrId", getDealBySlugOrId);

// Global error handler for this router
router.use((err, req, res, next) => {
  console.error("=== Deal Router Global Error Handler ===");
  console.error("Error:", err);
  console.error("Error message:", err?.message);
  console.error("Error stack:", err?.stack);
  
  if (!res.headersSent) {
    res.status(err.status || 500).json({
      success: false,
      message: err.message || "Internal server error",
    });
  }
});

module.exports = router;
