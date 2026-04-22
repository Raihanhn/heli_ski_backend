const Blog = require("../models/blogModel");
const cloudinary = require("../config/cloudinary");

// CREATE Blog
exports.createBlog = async (req, res) => {
  try {


    // Handle image upload
    let imageData = null;
    if (req.file) {


      // Ensure we have the Cloudinary URL
      if (!req.file.secure_url) {
        console.warn("Warning: secure_url not found in uploaded file");
      }

      imageData = {
        url: req.file.secure_url || req.file.path,
        public_id: req.file.filename,
        secure_url: req.file.secure_url,
      };
    }


    // ✅ Handle metaKeywords - it can come as array from FormData
    let metaKeywords = [];
    if (req.body.metaKeywords) {
      if (Array.isArray(req.body.metaKeywords)) {
        metaKeywords = req.body.metaKeywords;
      } else if (typeof req.body.metaKeywords === "string") {
        metaKeywords = [req.body.metaKeywords];
      } else {
        // Handle case where metaKeywords might be sent as multiple fields with same name
        metaKeywords = Object.values(req.body)
          .filter((value, key) => key.includes("metaKeywords"))
          .map((value) => value.toString());
      }
    }


    // Parse tags if provided
    let tags = [];
    if (req.body.tags) {
      try {
        tags = JSON.parse(req.body.tags);
        // Validate each tag
        tags = tags.map(tag => ({
          text: tag.text,
          position: tag.position || 'top-right',
          backgroundColor: tag.backgroundColor || '#3B82F6',
          textColor: tag.textColor || '#FFFFFF',
          fontSize: tag.fontSize || 'text-sm'
        }));
      } catch (error) {
        console.warn("Error parsing tags:", error);
      }
    }

    // Only include slug if explicitly provided
    const blogData = {
      title: req.body.title,
      content: req.body.content,
      image: imageData,
      tags: tags,
      metaTitle: req.body.metaTitle,
      metaDescription: req.body.metaDescription,
      metaKeywords: metaKeywords,
    };

    // Only add slug if it's explicitly provided and not empty
    if (req.body.slug && req.body.slug.trim() !== "") {
      blogData.slug = req.body.slug.trim();
    }

    const blog = await Blog.create(blogData);



    res.status(201).json(blog);
  } catch (err) {
    console.error("❌ Create Blog Error:", err);
    res.status(500).json({ error: err.message });
  }
};

// UPDATE Blog
exports.updateBlog = async (req, res) => {
  try {


    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).json({ error: "Blog not found" });

    let imageData = blog.image;

    // If a new image was uploaded, replace old one
    if (req.file) {

      // Delete old image from Cloudinary if exists
      if (blog.image?.public_id) {
        try {
          await cloudinary.uploader.destroy(blog.image.public_id, {
            resource_type: "image",
          });
        } catch (error) {
          console.error("Error deleting old image:", error);
          // Continue with the update even if delete fails
        }
      }

      // Process new image
      imageData = {
        url: req.file.secure_url || req.file.path,
        public_id: req.file.filename,
        secure_url: req.file.secure_url,
      };

    }

    // ✅ Handle metaKeywords
    let metaKeywords = blog.metaKeywords;
    if (req.body.metaKeywords) {
      if (Array.isArray(req.body.metaKeywords)) {
        metaKeywords = req.body.metaKeywords;
      } else if (typeof req.body.metaKeywords === "string") {
        metaKeywords = [req.body.metaKeywords];
      } else {
        metaKeywords = Object.values(req.body)
          .filter((value, key) => key.includes("metaKeywords"))
          .map((value) => value.toString());
      }
    }

    // Handle tags
    let tags = blog.tags || [];
    if (req.body.tags) {
      try {
        tags = JSON.parse(req.body.tags);
        // Validate each tag
        tags = tags.map(tag => ({
          text: tag.text,
          position: tag.position || 'top-right',
          backgroundColor: tag.backgroundColor || '#3B82F6',
          textColor: tag.textColor || '#FFFFFF',
          fontSize: tag.fontSize || 'text-sm'
        }));
      } catch (error) {
        console.warn("Error parsing tags during update:", error);
      }
    }

    // ✅ Update blog fields
    blog.title = req.body.title || blog.title;
    blog.content = req.body.content || blog.content;

    // Only update slug if explicitly provided and not empty
    if (req.body.slug && req.body.slug.trim() !== "") {
      blog.slug = req.body.slug.trim();
    }
    blog.image = imageData;
    blog.slug = req.body.slug || blog.slug;
    blog.metaTitle = req.body.metaTitle || blog.metaTitle;
    blog.metaDescription = req.body.metaDescription || blog.metaDescription;
    blog.metaKeywords = metaKeywords;
    blog.tags = tags;

    await blog.save();



    res.json(blog);
  } catch (err) {
    console.error("❌ Update Blog Error:", err);
    res.status(500).json({ error: err.message });
  }
};

// GET all blogs - FIXED: Sort by order first
exports.getBlogs = async (req, res) => {
  try {
    const blogs = await Blog.find().sort({ order: 1, createdAt: -1 }); // ✅ Sort by order first
    res.json(blogs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// DELETE Blog
exports.deleteBlog = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).json({ error: "Blog not found" });

    // ✅ Properly delete image from Cloudinary
    if (blog.image?.public_id) {
      await cloudinary.uploader.destroy(blog.image.public_id, {
        resource_type: "image",
      });
    }

    await blog.deleteOne();
    res.json({ message: "Blog deleted successfully" });
  } catch (err) {
    console.error("DeleteBlog Error:", err);
    res.status(500).json({ error: err.message });
  }
};

// REORDER Blogs - ADDED DEBUGGING
exports.reorderBlogs = async (req, res) => {
  try {
    const { blogIds } = req.body;


    if (!Array.isArray(blogIds) || blogIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid blog IDs",
      });
    }

    const blogs = await Blog.find({ _id: { $in: blogIds } });

    if (blogs.length !== blogIds.length) {
      return res.status(404).json({
        success: false,
        message: "One or more blogs not found",
      });
    }

    const reorderedBlogs = blogIds.map((id) =>
      blogs.find((blog) => blog._id.equals(id))
    );

    // Update order for each blog
    for (const [index, blog] of reorderedBlogs.entries()) {
      blog.order = index;
      await blog.save({ validateBeforeSave: false });
    }


    res.json({
      success: true,
      message: "Blogs reordered successfully",
      blogs: reorderedBlogs.map((blog) => ({
        _id: blog._id,
        title: blog.title,
        slug: blog.slug,
        order: blog.order,
      })),
    });
  } catch (error) {
    console.error("ReorderBlogs Error:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Server Error",
    });
  }
};
