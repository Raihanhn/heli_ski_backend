const mongoose = require("mongoose");

const blogSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    content: {
      type: String,
      required: true,
    },
    image: {
      url: { type: String },
      public_id: { type: String },
    },
    order: { type: Number, default: 0 },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    // ✅ SEO Fields
    slug: {
      type: String,
      trim: true,
      lowercase: true,
      default: "", // Set default as empty string
      sparse: true,
    },
    metaTitle: {
      type: String,
      trim: true,
    },
    metaDescription: {
      type: String,
      trim: true,
      maxlength: 160,
    },
    metaKeywords: [
      {
        type: String,
        trim: true,
      },
    ],
    tags: [{
      text: {
        type: String,
        required: true,
        trim: true
      },
      position: {
        type: String,
        enum: ['top-right', 'top-left', 'bottom-right', 'bottom-left', 'center'],
        default: 'center'
      },
      backgroundColor: {
        type: String,
        default: '#3B82F6'  // Default blue color
      },
      textColor: {
        type: String,
        default: '#FFFFFF'  // Default white color
      },
      fontSize: {
        type: String,
        enum: ['text-xs', 'text-sm', 'text-base', 'text-lg'],
        default: 'text-sm'
      }
    }],
  },
  { timestamps: true }
);

// ✅ Auto-generate slug from title if not provided
blogSchema.pre("save", function (next) {
  if (this.isModified("title") && !this.slug) {
    this.slug = this.title
      .toLowerCase()
      .replace(/[^a-z0-9 -]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .trim("-");
  }
  next();
});

module.exports = mongoose.model("Blog", blogSchema);
