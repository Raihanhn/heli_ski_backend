const express = require("express");
const router = express.Router();
const {
  registerUser,
  loginUser,
  getCurrentUser,
  changePassword,
  getSupportAdmin,
  getUserById,
  getAllUsers,
  registerSubadmin,
  updateSubadmin,
  deleteSubadmin,
  verifyEmail,
  resendVerification,
  forgotPassword,
  resetPassword,
} = require("../controllers/authController");

router.post("/register", registerUser);
router.post("/login", loginUser);
router.get("/me", getCurrentUser);
router.put("/change-password", changePassword);
router.get("/support-admin", getSupportAdmin);
router.get("/:id", getUserById);
router.get("/", getAllUsers);
router.post("/register-subadmin", registerSubadmin);
router.put("/update-subadmin/:id", updateSubadmin);
router.delete("/delete-subadmin/:id", deleteSubadmin);
router.post("/verify-email", verifyEmail);
router.post("/resend-verification", resendVerification);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);

module.exports = router;
