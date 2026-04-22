const multer = require("multer");
const { CloudinaryStorage } = require("multer-storage-cloudinary");
const cloudinary = require("../config/cloudinary");

const storage = new CloudinaryStorage({
  cloudinary,
  params: (req, file) => {
    let folder = "uploads";
    let resource_type = "auto";

    // Existing folders
    if (file.fieldname === "photos") {
      folder = "trips/photos";
      resource_type = "image";
    }
    if (file.fieldname === "videos") {
      folder = "trips/videos";
      resource_type = "video";
    }
    if (file.fieldname === "analytics") folder = "analytics";

    // ✅ New: Gallery images for trips
    if (file.fieldname === "gallery") {
      folder = "trips/gallery";
      resource_type = "image";
    }

    // ✅ Job application files
    if (file.fieldname === "resume") folder = "jobApplications/resumes";
    if (file.fieldname === "coverLetter")
      folder = "jobApplications/coverLetters";
    
    // ✅ Blog images
    if (file.fieldname === "image") {
      folder = "blogs";
      resource_type = "image";
    }

    return {
      folder,
      resource_type,
      allowed_formats: [
        "jpg",
        "png",
        "jpeg",
        "webp",
        "pdf",
        "doc",
        "docx",
        "mp4",
        "mov",
        "avi",
        "mkv",
      ],
    };
  },
});

const uploadMiddleware = multer({
  storage,
  limits: { 
    fileSize: 30 * 1024 * 1024, // 30MB - Let Cloudinary handle the 10MB limit check
    fieldSize: 50 * 1024 * 1024 
  },
});

module.exports = uploadMiddleware;
