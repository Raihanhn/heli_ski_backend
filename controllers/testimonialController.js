const Testimonial = require("../models/testimonialModel");
const cloudinary = require("../config/cloudinary");

// ✅ Utility: Delete Cloudinary files safely
const deleteCloudinaryFiles = async (files = [], type = "image") => {
  if (!["image", "video"].includes(type)) type = "image";
  try {
    for (const file of files) {
      if (!file.public_id) continue;
      await cloudinary.uploader.destroy(file.public_id, {
        resource_type: type,
      });
    }
  } catch (err) {
    console.error("Cloudinary delete error:", err);
  }
};

// ============================
// ✅ Create a Testimonial
// ============================
const createTestimonial = async (req, res) => {
  try {
    const { name, country, text } = req.body;

    // Check if image was uploaded
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload a customer photo",
      });
    }

    const image = {
      url: req.file.path || req.file.secure_url,
      public_id: req.file.filename || req.file.public_id,
    };

    const testimonial = new Testimonial({
      name,
      country,
      text,
      image,
    });

    await testimonial.save();

    res.status(201).json({
      success: true,
      message: "Testimonial created successfully",
      data: testimonial,
    });
  } catch (err) {
    console.error("CreateTestimonial Error:", err);

    // Delete uploaded image if testimonial creation fails
    if (req.file) {
      await cloudinary.uploader.destroy(req.file.filename);
    }

    if (err.name === "ValidationError") {
      const messages = Object.values(err.errors).map((val) => val.message);
      return res.status(400).json({
        success: false,
        message: messages.join(", "),
      });
    }

    res.status(500).json({ success: false, message: err.message });
  }
};

// ============================
// ✅ Get all Testimonials
// ============================
const getTestimonials = async (req, res) => {
  try {
    const { search, page = 1, limit = 10 } = req.query;

    let query = {};

    // Search functionality
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { country: { $regex: search, $options: "i" } },
        { text: { $regex: search, $options: "i" } },
      ];
    }

    const testimonials = await Testimonial.find(query)
      .sort({ order: 1, createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Testimonial.countDocuments(query);

    res.json({
      success: true,
      data: testimonials,
      count: testimonials.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ============================
// ✅ Get Testimonial by ID
// ============================
const getTestimonialById = async (req, res) => {
  try {
    const testimonial = await Testimonial.findById(req.params.id);
    if (!testimonial)
      return res
        .status(404)
        .json({ success: false, message: "Testimonial not found" });
    res.json({ success: true, data: testimonial });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ============================
// ✅ Update Testimonial
// ============================
const updateTestimonial = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, country, text } = req.body;

    const testimonial = await Testimonial.findById(id);
    if (!testimonial)
      return res
        .status(404)
        .json({ success: false, message: "Testimonial not found" });

    // ✅ Update main fields
    testimonial.name = name ?? testimonial.name;
    testimonial.country = country ?? testimonial.country;
    testimonial.text = text ?? testimonial.text;

    // ✅ Replace image if uploaded
    if (req.file) {
      // Delete old image from Cloudinary
      if (testimonial.image?.public_id) {
        await deleteCloudinaryFiles([testimonial.image], "image");
      }

      testimonial.image = {
        url: req.file.path,
        public_id: req.file.filename,
      };
    }

    await testimonial.save();

    res.json({
      success: true,
      message: "Testimonial updated successfully",
      data: testimonial,
    });
  } catch (err) {
    console.error("UpdateTestimonial Error:", err);

    // Delete new uploaded image if update fails
    if (req.file) {
      await cloudinary.uploader.destroy(req.file.filename);
    }

    if (err.name === "ValidationError") {
      const messages = Object.values(err.errors).map((val) => val.message);
      return res.status(400).json({
        success: false,
        message: messages.join(", "),
      });
    }

    res.status(500).json({ success: false, message: err.message });
  }
};

// ============================
// ✅ Delete Testimonial (with Cloudinary cleanup)
// ============================
const deleteTestimonial = async (req, res) => {
  try {
    const { id } = req.params;
    const testimonial = await Testimonial.findById(id);
    if (!testimonial)
      return res
        .status(404)
        .json({ success: false, message: "Testimonial not found" });

    // Delete image from Cloudinary
    if (testimonial.image?.public_id) {
      await deleteCloudinaryFiles([testimonial.image], "image");
    }

    await Testimonial.findByIdAndDelete(id);

    res.json({ success: true, message: "Testimonial deleted successfully" });
  } catch (err) {
    console.error("DeleteTestimonial Error:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};

// ============================
// ✅ Reorder Testimonials
// ============================
const reorderTestimonials = async (req, res) => {
  try {
    const { testimonialIds } = req.body;

    if (!Array.isArray(testimonialIds) || testimonialIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid testimonial IDs",
      });
    }

    const testimonials = await Testimonial.find({ _id: { $in: testimonialIds } });

    if (testimonials.length !== testimonialIds.length) {
      return res.status(404).json({
        success: false,
        message: "One or more testimonials not found",
      });
    }

    const reorderedTestimonials = testimonialIds.map((id) =>
      testimonials.find((testimonial) => testimonial._id.equals(id))
    );

    // Update order for each testimonial
    for (const [index, testimonial] of reorderedTestimonials.entries()) {
      testimonial.order = index;
      await testimonial.save({ validateBeforeSave: false });
    }

    res.json({
      success: true,
      message: "Testimonials reordered successfully",
      testimonials: reorderedTestimonials.map((testimonial) => ({
        _id: testimonial._id,
        name: testimonial.name,
        country: testimonial.country,
        order: testimonial.order,
      })),
    });
  } catch (error) {
    console.error("ReorderTestimonials Error:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Server Error",
    });
  }
};

module.exports = {
  createTestimonial,
  getTestimonials,
  updateTestimonial,
  deleteTestimonial,
  getTestimonialById,
  reorderTestimonials,
};
