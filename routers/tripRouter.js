const express = require("express");
const uploadMiddleware = require("../middlewares/uploadMiddleware");
const {
  addTrip,
  getTrips,
  updateTrip,
  deleteTrip,
  getTripById,
  reorderTrips,
  toggleCancelled,
  toggleSoldout,
  toggleDisplay,
  getTripBySlugOrId,
} = require("../controllers/tripController");

const router = express.Router();

router.post(
  "/add",
  uploadMiddleware.fields([
    { name: "photos", maxCount: 10 },
    { name: "videos", maxCount: 5 },
    { name: "gallery", maxCount: 10 }, // ✅ Added gallery field
  ]),
  addTrip
);

// For updating trips
router.put(
  "/:id",
  uploadMiddleware.fields([
    { name: "photos", maxCount: 10 },
    { name: "videos", maxCount: 5 },
    { name: "gallery", maxCount: 10 }, // ✅ Added gallery field
  ]),
  updateTrip
);

router.get("/", getTrips);
router.delete("/:id", deleteTrip);
// router.get("/:id", getTripById);
router.post("/reorder", reorderTrips);
router.post("/:id/toggle-cancelled", toggleCancelled);
router.post("/:id/toggle-soldout", toggleSoldout);
router.post("/:id/toggle-display", toggleDisplay);
router.get("/:slugOrId", getTripBySlugOrId);

module.exports = router;
