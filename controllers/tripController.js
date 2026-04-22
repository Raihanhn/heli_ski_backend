const Trip = require("../models/tripModel");
const cloudinary = require("../config/cloudinary");
const fastJson = require("fast-json-stringify");
const zlib = require("zlib");
const mongoose = require("mongoose");

const safeParse = (value, fallback = []) => {
  try {
    if (!value) return fallback;
    return typeof value === "string" ? JSON.parse(value) : value;
  } catch (err) {
    console.warn("JSON parse error for value:", value);
    return fallback;
  }
};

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
const addTrip = async (req, res) => {
  // try {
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
        typeof tagSettings === "string" ? JSON.parse(tagSettings) : tagSettings;

      if (Array.isArray(parsedTagSettings) && parsedTagSettings.length > 0) {
        processedTagSettings = parsedTagSettings;
      } else {
        processedTagSettings = [];
      }
    } catch (error) {
      console.error("Error parsing tagSettings:", error);
      processedTagSettings = [];
    }
  } else {
    if (req.body.tags) {
      try {
        const tags = JSON.parse(req.body.tags);
        processedTagSettings = tags.map((tag) => ({
          tag: tag.text || tag.tag || "",
          tagPosition: tag.tagPosition || tag.position || "top-right",
          tagBgColor: tag.tagBgColor || tag.backgroundColor || "#3B82F6",
          tagTextColor: tag.tagTextColor || tag.textColor || "#FFFFFF",
          tagFontSize: tag.tagFontSize || tag.fontSize || "text-base",
        }));
      } catch (error) {
        console.warn("Error parsing old tags format:", error);
      }
    } else if (req.body.tag) {
      processedTagSettings = [
        {
          tag: req.body.tag,
          tagPosition: req.body.tagPosition || "top-right",
          tagBgColor: req.body.tagBgColor || "#3B82F6",
          tagTextColor: req.body.tagTextColor || "#FFFFFF",
          tagFontSize: req.body.tagFontSize || "text-base",
        },
      ];
    }
  }

  let processedWeeks = [];
  if (weeks) {
    const parsedWeeks = typeof weeks === "string" ? JSON.parse(weeks) : weeks;

    processedWeeks = parsedWeeks.map((w) => ({
      weekName: w.weekName || "",
      dates: w.dates,
      price: w.price,
      deposit: w.deposit,
      status: w.status || "waitlist",
      loyaltyValue: w.loyaltyValue || 0,
      loyaltyType: w.loyaltyType || "percentage",
      discountValue: w.discountValue || 0,
      discountType: w.discountType || "percentage",
      spotsTotal: w.spotsTotal || 0,
      fakeInterest: w.fakeInterest || 0,
    }));
  }

  // Process the 8 content fields with new structure
  const processContentField = (fieldData, defaultLabel) => {
    console.log(`Processing field ${defaultLabel}:`, {
      fieldData,
      type: typeof fieldData,
    });

    // Handle JSON string format (from frontend)
    if (typeof fieldData === "string") {
      try {
        const parsed = JSON.parse(fieldData);
        console.log(`Parsed JSON for ${defaultLabel}:`, parsed);
        if (typeof parsed === "object" && parsed !== null) {
          const result = {
            content: parsed.content || "",
            label: parsed.label || defaultLabel,
            showOnHome:
              parsed.showOnHome === true || parsed.showOnHome === "true",
          };
          console.log(`Final result for ${defaultLabel}:`, result);
          return result;
        }
      } catch (e) {
        console.warn(`Failed to parse field data as JSON: ${fieldData}`);
      }
    }

    // Handle object format
    if (typeof fieldData === "object" && fieldData !== null) {
      const result = {
        content: fieldData.content || "",
        label: fieldData.label || defaultLabel,
        showOnHome:
          fieldData.showOnHome === true || fieldData.showOnHome === "true",
      };
      console.log(`Object result for ${defaultLabel}:`, result);
      return result;
    }

    // Fallback for old format
    const result = {
      content: fieldData || "",
      label: defaultLabel,
      showOnHome: false,
    };
    console.log(`Fallback result for ${defaultLabel}:`, result);
    return result;
  };

  const trip = new Trip({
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

  await trip.save();

  res.status(201).json({
    success: true,
    message: "Trip added successfully",
    trip,
  });
  // } catch (error) {
  //   console.error("AddTrip Error:", error);
  //   res
  //     .status(500)
  //     .json({ success: false, message: error.message || "Server Error" });
  // }
};
const updateTrip = async (req, res) => {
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

    console.log(req.body);

    const trip = await Trip.findById(id);
    if (!trip)
      return res
        .status(404)
        .json({ success: false, message: "Trip not found" });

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

    if (trip.gallery && trip.gallery.length > 0) {
      trip.gallery.forEach((existingItem) => {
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

    if (trip.photos && trip.photos.length > 0) {
      trip.photos.forEach((existingPhoto) => {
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

    if (trip.videos && trip.videos.length > 0) {
      trip.videos.forEach((existingVideo) => {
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

    trip.activities = processContentFieldUpdate(
      activities,
      trip.activities,
      "Activity Details"
    );
    trip.abilities = processContentFieldUpdate(
      abilities,
      trip.abilities,
      "Ability Details"
    );
    trip.inclusions = processContentFieldUpdate(
      inclusions,
      trip.inclusions,
      "Inclusion Details"
    );
    trip.packaging = processContentFieldUpdate(
      packaging,
      trip.packaging,
      "Packaging List"
    );
    trip.amenities = processContentFieldUpdate(
      amenities,
      trip.amenities,
      "Amenities"
    );
    trip.itinerary = processContentFieldUpdate(
      itinerary,
      trip.itinerary,
      "Itinerary"
    );
    trip.bookingDetails = processContentFieldUpdate(
      bookingDetails,
      trip.bookingDetails,
      "Booking Details"
    );
    trip.lodging = processContentFieldUpdate(
      lodging,
      trip.lodging,
      "Lodging Details"
    );
    trip.destination = destination ?? trip.destination;
    trip.location = location ?? trip.location;
    trip.slogan = slogan ?? trip.slogan;
    trip.description = description ?? trip.description;
    trip.aboutDescription = aboutDescription ?? trip.aboutDescription;
    trip.extras = safeParse(extras, trip.extras);
    trip.showOnHome = showOnHome ?? trip.showOnHome;
    trip.slug = slug !== undefined ? slug || null : trip.slug;
    trip.metaTitle =
      metaTitle !== undefined ? metaTitle || null : trip.metaTitle;
    trip.metaDescription =
      metaDescription !== undefined
        ? metaDescription || null
        : trip.metaDescription;
    trip.metaKeywords = safeParse(metaKeywords, trip.metaKeywords);

    if (tagSettings) {
      try {
        const parsedTagSettings =
          typeof tagSettings === "string"
            ? JSON.parse(tagSettings)
            : tagSettings;
        if (Array.isArray(parsedTagSettings) && parsedTagSettings.length > 0) {
          trip.tagSettings = parsedTagSettings;
        } else {
          trip.tagSettings = [];
        }
      } catch (error) {
        console.error("Error parsing tagSettings:", error);
        trip.tagSettings = [];
      }
    } else {
      trip.tagSettings = trip.tagSettings || [];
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

    trip.gallery = galleryData;

    const finalPhotos = [...parsedExistingPhotos];

    if (req.files?.photos?.length > 0) {
      const newPhotos = req.files.photos.map((file) => ({
        url: file.path || file.secure_url,
        public_id: file.filename || file.public_id,
      }));
      finalPhotos.push(...newPhotos);
    }

    trip.photos = finalPhotos;

    const finalVideos = [...parsedExistingVideos];

    if (req.files?.videos?.length > 0) {
      const newVideos = req.files.videos.map((file) => ({
        url: file.path || file.secure_url,
        public_id: file.filename || file.public_id,
      }));
      finalVideos.push(...newVideos);
    }

    trip.videos = finalVideos;

    if (weeks) {
      const parsedWeeks = typeof weeks === "string" ? JSON.parse(weeks) : weeks;
      const processedWeeks = parsedWeeks.map((w) => ({
        weekName: w.weekName || "",
        dates: w.dates,
        price: w.price,
        deposit: w.deposit,
        status: w.status || "waitlist",
        loyaltyValue: w.loyaltyValue || 0,
        loyaltyType: w.loyaltyType || "percentage",
        discountValue: w.discountValue || 0,
        discountType: w.discountType || "percentage",
        spotsTotal: w.spotsTotal || 0,
        fakeInterest: w.fakeInterest || 0,
      }));
      trip.weeks = processedWeeks;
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

    await trip.save();

    const updatedTrip = await Trip.findById(id);

    res.json({
      success: true,
      message: "Trip updated successfully",
      trip: updatedTrip,
    });
  } catch (error) {
    console.error("UpdateTrip Error:", error);
    res
      .status(500)
      .json({ success: false, message: error.message || "Server Error" });
  }
};

const getTrips = async (req, res) => {
  try {
    const { role } = req.query; // or req.user.role if using auth middleware

    // Fields to exclude for non-admin users
    const excludeFields = {
      activities: 0,
      abilities: 0,
      inclusions: 0,
      packaging: 0,
      lodging: 0,
      amenities: 0,
      itinerary: 0,
      bookingDetails: 0,
    };

    // If admin → return all fields
    const projection = role == "admin" ? {} : excludeFields;

    const trips = await Trip.find({}, projection).sort({ order: 1 }).lean();

    res.json({success: true, trips: trips});
  } catch (error) {
    console.error("❌ Error fetching trips:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

const tripStringify = fastJson({
  title: "Trip",
  type: "object",
  properties: {
    success: { type: "boolean" },
    trip: { type: "object" },
  },
});

const getTripById = async (req, res) => {
  try {
    const trip = await Trip.findById(req.params.id).lean();
    if (!trip)
      return res
        .status(404)
        .json({ success: false, message: "Trip not found" });

    const payload = tripStringify({ success: true, trip });
    res.setHeader("Content-Type", "application/json");
    res.send(payload);
  } catch (error) {
    console.error("GetTripById Error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

const deleteTrip = async (req, res) => {
  try {
    const { id } = req.params;
    const trip = await Trip.findById(id);
    if (!trip)
      return res
        .status(404)
        .json({ success: false, message: "Trip not found" });

    if (trip.photos?.length) await deleteCloudinaryFiles(trip.photos, "image");

    if (trip.videos?.length) await deleteCloudinaryFiles(trip.videos, "video");

    if (trip.gallery?.length) {
      const galleryImages = trip.gallery.map((item) => item.image);
      await deleteCloudinaryFiles(galleryImages, "image");
    }

    await Trip.findByIdAndDelete(id);
    res.json({ success: true, message: "Trip deleted successfully" });
  } catch (error) {
    console.error("DeleteTrip Error:", error);
    res
      .status(500)
      .json({ success: false, message: error.message || "Server Error" });
  }
};
const reorderTrips = async (req, res) => {
  try {
    const { tripIds } = req.body;
    if (!Array.isArray(tripIds) || tripIds.length === 0) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid trip IDs" });
    }

    const trips = await Trip.find({ _id: { $in: tripIds } });
    if (trips.length !== tripIds.length) {
      return res.status(404).json({
        success: false,
        message: "One or more trips not found",
      });
    }

    const reorderedTrips = tripIds.map((id) =>
      trips.find((trip) => trip._id.equals(id))
    );

    for (const [index, trip] of reorderedTrips.entries()) {
      trip.order = index;
      await trip.save({ validateBeforeSave: false });
    }

    res.json({
      success: true,
      message: "Trips reordered successfully",
      trips: reorderedTrips.map((trip) => ({
        _id: trip._id,
        destination: trip.destination,
        order: trip.order,
      })),
    });
  } catch (error) {
    console.error("ReorderTrips Error:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Server Error",
    });
  }
};

const toggleCancelled = async (req, res) => {
  try {
    const trip = await Trip.findById(req.params.id);
    if (!trip)
      return res
        .status(404)
        .json({ success: false, message: "Trip not found" });

    trip.cancelled = !trip.cancelled;
    await trip.save();

    res.json({
      success: true,
      message: `Trip ${
        trip.cancelled ? "cancelled" : "re-activated"
      } successfully`,
      data: trip,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const toggleSoldout = async (req, res) => {
  try {
    const trip = await Trip.findById(req.params.id);
    if (!trip)
      return res
        .status(404)
        .json({ success: false, message: "Trip not found" });

    trip.soldout = !trip.soldout;
    await trip.save();

    res.json({
      success: true,
      message: `Trip marked as ${trip.soldout ? "sold out" : "available"}`,
      data: trip,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const toggleDisplay = async (req, res) => {
  try {
    const trip = await Trip.findById(req.params.id);
    if (!trip)
      return res
        .status(404)
        .json({ success: false, message: "Trip not found" });

    trip.display = !trip.display;
    await trip.save();

    res.json({
      success: true,
      message: `Trip ${trip.display ? "displayed" : "hidden"} successfully`,
      data: trip,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getTripBySlugOrId = async (req, res) => {
  try {
    const { slugOrId } = req.params;
    const isObjectId = mongoose.Types.ObjectId.isValid(slugOrId);

    const query = isObjectId
      ? Trip.findById(slugOrId)
      : Trip.findOne({ slug: slugOrId });

    const trip = await query.lean();

    console.timeEnd("DB Fetch");

    if (!trip) {
      return res.status(404).json({
        success: false,
        message: "Trip not found",
      });
    }

    // Prepare response
    const response = { success: true, trip };

    // Optional gzip compress (you can remove if not needed)
    const compressed = zlib.gzipSync(JSON.stringify(response));

    // Send compressed response
    res.setHeader("Content-Type", "application/json");
    res.setHeader("Content-Encoding", "gzip");
    return res.send(compressed);
  } catch (error) {
    console.error("GetTripBySlugOrId Error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  addTrip,
  getTrips,
  getTripById,
  updateTrip,
  deleteTrip,
  reorderTrips,
  toggleCancelled,
  toggleSoldout,
  toggleDisplay,
  getTripBySlugOrId,
};
