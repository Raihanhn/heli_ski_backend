const express = require("express");
const router = express.Router();
const blogController = require("../controllers/blogController");
const uploadMiddleware = require("../middlewares/uploadMiddleware");
const { authMiddleware } = require("../middlewares/authMiddleware");

router.put("/reorder", blogController.reorderBlogs);
// Create blog with single featured image
router.post(
  "/",
  uploadMiddleware.single("image"),
  authMiddleware,
  blogController.createBlog
);

// Update blog (replace featured image if uploaded)
router.put(
  "/:id",
  uploadMiddleware.single("image"),
  authMiddleware,
  blogController.updateBlog
);

// Fetch all blogs
router.get("/", blogController.getBlogs);

// Delete a blog
router.delete("/:id", authMiddleware, blogController.deleteBlog);

module.exports = router;
