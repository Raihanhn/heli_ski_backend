const Deal = require("../models/dealModel");
const cloudinary = require("../config/cloudinary");
const mongoose = require("mongoose");

// ✅ Utility: Safe JSON parse
const safeParse = (value, fallback = []) => {
  try {
    if (!value) return fallback;
    return typeof value === "string" ? JSON.parse(value) : value;
  } catch (err) {
    console.warn("JSON parse error:", value);
    return fallback;
  }
};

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

// ✅ Utility: Delete Gallery Images
const deleteGalleryImages = async (galleryItems = []) => {
  try {
    for (const item of galleryItems) {
      if (item.image && item.image.public_id) {
        await cloudinary.uploader.destroy(item.image.public_id, {
          resource_type: "image",
        });
      }
    }
  } catch (err) {
    console.error("Cloudinary gallery delete error:", err);
  }
};

// ============================
// ✅ Create a Deal
// ============================
const createDeal = async (req, res) => {
  try {
    
    // Safely log request body (avoid circular references)
    try {
      const bodyCopy = { ...req.body };
      // Remove any circular references or large objects
      Object.keys(bodyCopy).forEach(key => {
        if (typeof bodyCopy[key] === 'object' && bodyCopy[key] !== null) {
          try {
            JSON.stringify(bodyCopy[key]);
          } catch (e) {
            bodyCopy[key] = '[Complex Object]';
          }
        }
      });
    } catch (e) {
      console.log("Request body: [Unable to stringify]");
    }
    
    const {
      destination,
      activities,
      abilities,
      inclusions,
      packaging,
      lodging,
      amenities,
      itinerary,
      bookingDetails,
      location,
      slogan,
      description,
      aboutDescription,
      weeks,
      extras,
      showOnHome,
      slug,
      metaTitle,
      metaDescription,
      metaKeywords,
      tagSettings,
    } = req.body;

    const photos =
      req.files?.photos?.map((file) => ({
        url: file.path || file.secure_url,
        public_id: file.filename || file.public_id,
      })) || [];

    const videos =
      req.files?.videos?.map((file) => ({
        url: file.path || file.secure_url,
        public_id: file.filename || file.public_id,
      })) || [];

    const galleryData = [];

    if (req.files?.gallery && req.files.gallery.length > 0) {
      for (let i = 0; i < req.files.gallery.length; i++) {
        const file = req.files.gallery[i];
        galleryData.push({
          image: {
            url: file.path || file.secure_url,
            public_id: file.filename || file.public_id,
          },
        });
      }
    }

    let processedTagSettings = [];
    if (tagSettings) {
      try {
        const parsedTagSettings =
          typeof tagSettings === "string"
            ? JSON.parse(tagSettings)
            : tagSettings;

        if (Array.isArray(parsedTagSettings) && parsedTagSettings.length > 0) {
          processedTagSettings = parsedTagSettings;
        } else {
          processedTagSettings = [];
        }
      } catch (error) {
        console.error("Error parsing tagSettings:", error);
        processedTagSettings = [];
      }
    }

    let processedWeeks = [];
    if (weeks) {
      try {
        const parsedWeeks = typeof weeks === "string" ? JSON.parse(weeks) : weeks;

        if (Array.isArray(parsedWeeks)) {
          processedWeeks = parsedWeeks.map((w) => {
            // Ensure dates is an array and convert strings to Date objects if needed
            let datesArray = [];
            if (Array.isArray(w.dates) && w.dates.length > 0) {
              datesArray = w.dates.map((date) => {
                if (date instanceof Date) {
                  return date;
                } else if (typeof date === "string") {
                  return new Date(date);
                }
                return date;
              });
            }

            return {
              weekName: w.weekName || "",
              dates: datesArray,
              price: w.price || 0,
              deposit: w.deposit || 0,
              status: "bookable", // Last-minute deals are always bookable
              loyaltyValue: w.loyaltyValue || 0,
              loyaltyType: w.loyaltyType || "percentage",
              discountValue: w.discountValue || 0,
              discountType: w.discountType || "percentage",
              spotsTotal: w.spotsTotal || 0,
              fakeInterest: w.fakeInterest || 0,
            };
          });
        }
      } catch (error) {
        console.error("Error parsing weeks:", error);
        processedWeeks = [];
      }
    }

    // Process the 8 content fields with new structure
    const processContentField = (fieldData, defaultLabel) => {
      // Handle JSON string format (from frontend)
      if (typeof fieldData === "string") {
        try {
          const parsed = JSON.parse(fieldData);
          if (typeof parsed === "object" && parsed !== null) {
            return {
              content: parsed.content || "",
              label: parsed.label || defaultLabel,
              showOnHome:
                parsed.showOnHome === true || parsed.showOnHome === "true",
            };
          }
        } catch (e) {
          console.warn(`Failed to parse field data as JSON: ${fieldData}`);
        }
      }

      // Handle object format
      if (typeof fieldData === "object" && fieldData !== null) {
        return {
          content: fieldData.content || "",
          label: fieldData.label || defaultLabel,
          showOnHome:
            fieldData.showOnHome === true || fieldData.showOnHome === "true",
        };
      }

      // Fallback for old format
      return {
        content: fieldData || "",
        label: defaultLabel,
        showOnHome: false,
      };
    };

    let deal;
    try {
      deal = new Deal({
        destination: destination || "",
        activities: processContentField(activities, "Activity Details"),
        abilities: processContentField(abilities, "Ability Details"),
        inclusions: processContentField(inclusions, "Inclusion Details"),
        packaging: processContentField(packaging, "Packaging List"),
        lodging: processContentField(lodging, "Lodging Details"),
        amenities: processContentField(amenities, "Amenities"),
        itinerary: processContentField(itinerary, "Itinerary"),
        bookingDetails: processContentField(bookingDetails, "Booking Details"),
        location: location || "",
        slogan: slogan || "",
        description: description || "",
        aboutDescription: aboutDescription || "",
        tagSettings: processedTagSettings,
        gallery: galleryData,
        weeks: processedWeeks,
        extras: safeParse(extras, []),
        photos,
        videos,
        showOnHome: showOnHome === "true" || showOnHome === true,
        slug: slug || null,
        metaTitle: metaTitle || null,
        metaDescription: metaDescription || null,
        metaKeywords: safeParse(metaKeywords, []),
      });
    } catch (createError) {
      console.error("Error creating deal object:", createError);
      throw createError;
    }

    try {
      await deal.save();
      console.log("Deal saved successfully:", deal._id);
    } catch (saveError) {
      console.error("Error saving deal:", saveError);
      throw saveError;
    }

    res.status(201).json({
      success: true,
      message: "Deal created successfully",
      deal,
      data: deal,
    });
  } catch (err) {
    console.error("=== CreateDeal Error ===");
    console.error("Error name:", err.name);
    console.error("Error message:", err.message);
    console.error("Error code:", err.code);
    console.error("Error stack:", err.stack);
    
    // Handle validation errors
    if (err.name === "ValidationError") {
      const validationErrors = Object.values(err.errors).map((e) => e.message);
      console.error("Validation errors:", validationErrors);
      return res.status(400).json({
        success: false,
        message: "Validation error",
        errors: validationErrors,
      });
    }

    // Handle duplicate key errors (e.g., unique slug)
    if (err.code === 11000) {
      const field = Object.keys(err.keyPattern || {})[0] || "field";
      console.error("Duplicate key error:", field);
      return res.status(400).json({
        success: false,
        message: `${field} already exists`,
      });
    }

    // Ensure error message is a string
    const errorMessage = err.message || err.toString() || "Server Error";
    console.error("Sending error response:", errorMessage);

    res.status(500).json({
      success: false,
      message: errorMessage,
    });
  }
};

// ============================
// ✅ Get all Deals
// ============================
const getDeals = async (req, res) => {
  try {
    const deals = await Deal.find()
      .sort({ order: 1, createdAt: -1 })
      .select(
        "-activities -abilities -inclusions -packaging -lodging -amenities -itinerary -bookingDetails"
      )
      .lean(); // makes fetching faster since it skips Mongoose document wrapping

    res.json({ success: true, data: deals });
  } catch (err) {
    console.error("GetDeals Error:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};

const reorderDeals = async (req, res) => {
  try {
    const { dealIds } = req.body;

    if (!Array.isArray(dealIds) || dealIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid deal IDs",
      });
    }

    // Validate that all IDs are valid MongoDB ObjectIds
    const validDealIds = dealIds.filter((id) => {
      return mongoose.Types.ObjectId.isValid(id);
    });

    if (validDealIds.length !== dealIds.length) {
      return res.status(400).json({
        success: false,
        message: "One or more deal IDs are invalid",
      });
    }

    // Update each deal with its new order using bulkWrite for better performance
    const bulkOperations = validDealIds.map((dealId, index) => ({
      updateOne: {
        filter: { _id: dealId },
        update: { $set: { order: index } },
      },
    }));

    await Deal.bulkWrite(bulkOperations);

    // Fetch all deals in the new order
    const updatedDeals = await Deal.find().sort({ order: 1 });

    res.json({
      success: true,
      message: "Deals reordered successfully",
      data: updatedDeals,
      deal: updatedDeals,
    });
  } catch (err) {
    console.error("Reorder deals error:", err);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// ============================
// ✅ Get Deal by ID
// ============================
const getDealById = async (req, res) => {
  try {
    const deal = await Deal.findById(req.params.id);
    if (!deal)
      return res
        .status(404)
        .json({ success: false, message: "Deal not found" });
    res.json({ success: true, deal, data: deal });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ============================
// ✅ Get Deal by Slug or ID
// ============================
const getDealBySlugOrId = async (req, res) => {
  try {
    const { slugOrId } = req.params;

    const isObjectId = mongoose.Types.ObjectId.isValid(slugOrId);

    let deal;
    if (isObjectId) {
      deal = await Deal.findById(slugOrId);
    } else {
      deal = await Deal.findOne({ slug: slugOrId });
    }

    if (!deal) {
      return res.status(404).json({
        success: false,
        message: "Deal not found",
      });
    }

    res.json({
      success: true,
      deal,
      data: deal,
    });
  } catch (error) {
    console.error("GetDealBySlugOrId Error:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Server Error",
    });
  }
};

// ============================
// ✅ Update Deal
// ============================
const updateDeal = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      destination,
      activities,
      abilities,
      inclusions,
      packaging,
      lodging,
      itinerary,
      amenities,
      bookingDetails,
      location,
      slogan,
      description,
      aboutDescription,
      weeks,
      extras,
      showOnHome,
      slug,
      metaTitle,
      metaDescription,
      metaKeywords,
      existingGallery,
      existingPhotos,
      existingVideos,
      tagSettings,
    } = req.body;

    const deal = await Deal.findById(id);
    if (!deal)
      return res
        .status(404)
        .json({ success: false, message: "Deal not found" });

    const galleryImagesToDelete = [];
    let parsedExistingGallery = [];

    try {
      parsedExistingGallery = existingGallery
        ? typeof existingGallery === "string"
          ? JSON.parse(existingGallery)
          : existingGallery
        : [];
    } catch (parseError) {
      console.error("Error parsing existingGallery:", parseError);
    }

    if (deal.gallery && deal.gallery.length > 0) {
      deal.gallery.forEach((existingItem) => {
        const stillExists = parsedExistingGallery.some(
          (newItem) =>
            newItem.image &&
            newItem.image.public_id === existingItem.image.public_id
        );

        if (
          !stillExists &&
          existingItem.image &&
          existingItem.image.public_id
        ) {
          galleryImagesToDelete.push(existingItem);
        }
      });
    }

    const photosToDelete = [];
    let parsedExistingPhotos = [];

    try {
      parsedExistingPhotos = existingPhotos
        ? typeof existingPhotos === "string"
          ? JSON.parse(existingPhotos)
          : existingPhotos
        : [];
    } catch (parseError) {
      console.error("Error parsing existingPhotos:", parseError);
    }

    if (deal.photos && deal.photos.length > 0) {
      deal.photos.forEach((existingPhoto) => {
        const stillExists = parsedExistingPhotos.some(
          (newPhoto) => newPhoto.public_id === existingPhoto.public_id
        );

        if (!stillExists && existingPhoto.public_id) {
          photosToDelete.push(existingPhoto);
        }
      });
    }

    const videosToDelete = [];
    let parsedExistingVideos = [];

    try {
      parsedExistingVideos = existingVideos
        ? typeof existingVideos === "string"
          ? JSON.parse(existingVideos)
          : existingVideos
        : [];
    } catch (parseError) {
      console.error("Error parsing existingVideos:", parseError);
    }

    if (deal.videos && deal.videos.length > 0) {
      deal.videos.forEach((existingVideo) => {
        const stillExists = parsedExistingVideos.some(
          (newVideo) => newVideo.public_id === existingVideo.public_id
        );

        if (!stillExists && existingVideo.public_id) {
          videosToDelete.push(existingVideo);
        }
      });
    }

    // Process the 8 content fields with new structure for updates
    const processContentFieldUpdate = (
      fieldData,
      existingField,
      defaultLabel
    ) => {
      if (fieldData !== undefined && fieldData !== null) {
        // Handle JSON string format (from frontend)
        if (typeof fieldData === "string") {
          try {
            const parsed = JSON.parse(fieldData);
            if (typeof parsed === "object" && parsed !== null) {
              return {
                content: parsed.content || "",
                label: parsed.label || defaultLabel,
                showOnHome:
                  parsed.showOnHome === true || parsed.showOnHome === "true",
              };
            }
          } catch (e) {
            console.warn(`Failed to parse field data as JSON: ${fieldData}`);
          }
        }

        // Handle object format
        if (typeof fieldData === "object") {
          return {
            content: fieldData.content || "",
            label: fieldData.label || defaultLabel,
            showOnHome:
              fieldData.showOnHome === true || fieldData.showOnHome === "true",
          };
        }

        // Fallback for old string format
        return {
          content: fieldData || "",
          label: defaultLabel,
          showOnHome: false,
        };
      }
      return (
        existingField || {
          content: "",
          label: defaultLabel,
          showOnHome: false,
        }
      );
    };

    deal.activities = processContentFieldUpdate(
      activities,
      deal.activities,
      "Activity Details"
    );
    deal.abilities = processContentFieldUpdate(
      abilities,
      deal.abilities,
      "Ability Details"
    );
    deal.inclusions = processContentFieldUpdate(
      inclusions,
      deal.inclusions,
      "Inclusion Details"
    );
    deal.packaging = processContentFieldUpdate(
      packaging,
      deal.packaging,
      "Packaging List"
    );
    deal.amenities = processContentFieldUpdate(
      amenities,
      deal.amenities,
      "Amenities"
    );
    deal.itinerary = processContentFieldUpdate(
      itinerary,
      deal.itinerary,
      "Itinerary"
    );
    deal.bookingDetails = processContentFieldUpdate(
      bookingDetails,
      deal.bookingDetails,
      "Booking Details"
    );
    deal.lodging = processContentFieldUpdate(
      lodging,
      deal.lodging,
      "Lodging Details"
    );
    deal.destination = destination ?? deal.destination;
    deal.location = location ?? deal.location;
    deal.slogan = slogan ?? deal.slogan;
    deal.description = description ?? deal.description;
    deal.aboutDescription = aboutDescription ?? deal.aboutDescription;
    deal.extras = safeParse(extras, deal.extras);
    deal.showOnHome = showOnHome ?? deal.showOnHome;
    deal.slug = slug !== undefined ? slug || null : deal.slug;
    deal.metaTitle =
      metaTitle !== undefined ? metaTitle || null : deal.metaTitle;
    deal.metaDescription =
      metaDescription !== undefined
        ? metaDescription || null
        : deal.metaDescription;
    deal.metaKeywords = safeParse(metaKeywords, deal.metaKeywords);

    if (tagSettings) {
      try {
        const parsedTagSettings =
          typeof tagSettings === "string"
            ? JSON.parse(tagSettings)
            : tagSettings;
        if (Array.isArray(parsedTagSettings) && parsedTagSettings.length > 0) {
          deal.tagSettings = parsedTagSettings;
        } else {
          deal.tagSettings = [];
        }
      } catch (error) {
        console.error("Error parsing tagSettings:", error);
        deal.tagSettings = [];
      }
    } else {
      deal.tagSettings = deal.tagSettings || [];
    }

    const galleryData = [];

    // Add existing gallery items
    if (Array.isArray(parsedExistingGallery)) {
      parsedExistingGallery.forEach((galleryItem) => {
        if (galleryItem && galleryItem.image && galleryItem.image.url) {
          galleryData.push({
            image: {
              url: galleryItem.image.url,
              public_id:
                galleryItem.image.public_id ||
                `gallery-${Date.now()}-${Math.random()}`,
            },
          });
        }
      });
    }

    // Add new gallery files
    if (req.files?.gallery && req.files.gallery.length > 0) {
      req.files.gallery.forEach((file) => {
        galleryData.push({
          image: {
            url: file.path || file.secure_url,
            public_id: file.filename || file.public_id,
          },
        });
      });
    }

    deal.gallery = galleryData;

    const finalPhotos = [...parsedExistingPhotos];

    if (req.files?.photos?.length > 0) {
      const newPhotos = req.files.photos.map((file) => ({
        url: file.path || file.secure_url,
        public_id: file.filename || file.public_id,
      }));
      finalPhotos.push(...newPhotos);
    }

    deal.photos = finalPhotos;

    const finalVideos = [...parsedExistingVideos];

    if (req.files?.videos?.length > 0) {
      const newVideos = req.files.videos.map((file) => ({
        url: file.path || file.secure_url,
        public_id: file.filename || file.public_id,
      }));
      finalVideos.push(...newVideos);
    }

    deal.videos = finalVideos;

    if (weeks) {
      const parsedWeeks = typeof weeks === "string" ? JSON.parse(weeks) : weeks;
      const processedWeeks = parsedWeeks.map((w) => ({
        weekName: w.weekName || "",
        dates: w.dates,
        price: w.price,
        deposit: w.deposit,
        status: "bookable", // Last-minute deals are always bookable
        loyaltyValue: w.loyaltyValue || 0,
        loyaltyType: w.loyaltyType || "percentage",
        discountValue: w.discountValue || 0,
        discountType: w.discountType || "percentage",
        spotsTotal: w.spotsTotal || 0,
        fakeInterest: w.fakeInterest || 0,
      }));
      deal.weeks = processedWeeks;
    }

    if (galleryImagesToDelete.length > 0) {
      await deleteGalleryImages(galleryImagesToDelete);
    }

    if (photosToDelete.length > 0) {
      await deleteCloudinaryFiles(photosToDelete, "image");
    }

    if (videosToDelete.length > 0) {
      await deleteCloudinaryFiles(videosToDelete, "video");
    }

    await deal.save();

    const updatedDeal = await Deal.findById(id);

    res.json({
      success: true,
      message: "Deal updated successfully",
      deal: updatedDeal,
      data: updatedDeal,
    });
  } catch (err) {
    console.error("UpdateDeal Error:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};

// ============================
// ✅ Delete Deal (with Cloudinary cleanup)
// ============================
const deleteDeal = async (req, res) => {
  try {
    const { id } = req.params;
    const deal = await Deal.findById(id);
    if (!deal)
      return res
        .status(404)
        .json({ success: false, message: "Deal not found" });

    if (deal.photos?.length) await deleteCloudinaryFiles(deal.photos, "image");

    if (deal.videos?.length) await deleteCloudinaryFiles(deal.videos, "video");

    if (deal.gallery?.length) {
      const galleryImages = deal.gallery.map((item) => item.image);
      await deleteCloudinaryFiles(galleryImages, "image");
    }

    await Deal.findByIdAndDelete(id);

    res.json({ success: true, message: "Deal deleted successfully" });
  } catch (err) {
    console.error("DeleteDeal Error:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};

// ============================
// ✅ Toggle Cancelled
// ============================
const toggleCancelled = async (req, res) => {
  try {
    const deal = await Deal.findById(req.params.id);
    if (!deal)
      return res
        .status(404)
        .json({ success: false, message: "Deal not found" });

    deal.cancelled = !deal.cancelled;
    await deal.save();

    res.json({
      success: true,
      message: `Deal ${
        deal.cancelled ? "cancelled" : "re-activated"
      } successfully`,
      data: deal,
      deal,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ============================
// ✅ Toggle Sold Out
// ============================
const toggleSoldout = async (req, res) => {
  try {
    const deal = await Deal.findById(req.params.id);
    if (!deal)
      return res
        .status(404)
        .json({ success: false, message: "Deal not found" });

    deal.soldout = !deal.soldout;
    await deal.save();

    res.json({
      success: true,
      message: `Deal marked as ${deal.soldout ? "sold out" : "available"}`,
      data: deal,
      deal,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ============================
// ✅ Toggle Display
// ============================
const toggleDisplay = async (req, res) => {
  try {
    const deal = await Deal.findById(req.params.id);
    if (!deal)
      return res
        .status(404)
        .json({ success: false, message: "Deal not found" });

    deal.display = !deal.display;
    await deal.save();

    res.json({
      success: true,
      message: `Deal ${deal.display ? "displayed" : "hidden"} successfully`,
      data: deal,
      deal,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ============================
// ✅ Add, Update, Delete Weeks
// ============================
const addWeek = async (req, res) => {
  try {
    const deal = await Deal.findById(req.params.id);
    if (!deal)
      return res
        .status(404)
        .json({ success: false, message: "Deal not found" });

    deal.weeks.push(req.body);
    await deal.save();

    res.status(201).json({
      success: true,
      message: "Week added successfully",
      data: deal,
      deal,
    });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

const updateWeek = async (req, res) => {
  try {
    const { id, weekId } = req.params;
    const deal = await Deal.findById(id);
    if (!deal)
      return res
        .status(404)
        .json({ success: false, message: "Deal not found" });

    const week = deal.weeks.id(weekId);
    if (!week)
      return res
        .status(404)
        .json({ success: false, message: "Week not found" });

    Object.assign(week, req.body);
    await deal.save();

    res.json({
      success: true,
      message: "Week updated successfully",
      data: deal,
      deal,
    });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

const deleteWeek = async (req, res) => {
  try {
    const { id, weekId } = req.params;
    const deal = await Deal.findById(id);
    if (!deal)
      return res
        .status(404)
        .json({ success: false, message: "Deal not found" });

    const week = deal.weeks.id(weekId);
    if (!week)
      return res
        .status(404)
        .json({ success: false, message: "Week not found" });

    week.remove();
    await deal.save();

    res.json({
      success: true,
      message: "Week deleted successfully",
      data: deal,
      deal,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = {
  createDeal,
  getDeals,
  updateDeal,
  deleteDeal,
  getDealById,
  getDealBySlugOrId,
  toggleCancelled,
  toggleSoldout,
  addWeek,
  updateWeek,
  deleteWeek,
  toggleDisplay,
  reorderDeals,
};
