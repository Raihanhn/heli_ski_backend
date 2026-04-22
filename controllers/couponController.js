// controllers/couponController.js
const Coupon = require("../models/couponModel");
const Trip = require("../models/tripModel"); // Make sure to import Trip model

// @desc Get all coupons with optional filtering
const getCoupons = async (req, res) => {
  try {
    const { tripId, weekId, activeOnly } = req.query;

    let query = {};

    // Filter by trip if provided
    if (tripId) {
      query.$or = [
        { trip: null }, // General coupons
        { trip: tripId }, // Trip-specific coupons
      ];
    }

    // Filter by week if provided
    if (weekId) {
      query.$or = [{ week: null }, { week: weekId }];
    }

    // Filter active coupons only
    if (activeOnly === "true") {
      query.isActive = true;
      query.expiry = { $gte: new Date() };
    }

    const coupons = await Coupon.find(query)
      .populate("trip", "destination location")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      coupons,
    });
  } catch (err) {
    console.error("Get coupons error:", err);
    res.status(500).json({
      success: false,
      message: "Server error: " + err.message,
    });
  }
};

// @desc Create coupon
const createCoupon = async (req, res) => {
  try {
    const { code, type, value, expiry, isActive, tripId, weekId } = req.body;

    // Validate required fields
    if (!code || !type || !value || !expiry) {
      return res.status(400).json({
        success: false,
        message: "Required fields are missing",
      });
    }

    // Validate value based on type
    if (type === "percentage" && value > 100) {
      return res.status(400).json({
        success: false,
        message: "Percentage value cannot exceed 100%",
      });
    }

    if (value <= 0) {
      return res.status(400).json({
        success: false,
        message: "Coupon value must be greater than 0",
      });
    }

    // Check if coupon code already exists
    const existing = await Coupon.findOne({ code: code.toUpperCase().trim() });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: "Coupon code already exists",
      });
    }

    // Validate trip and week if provided
    let tripDetails = null;
    let weekDetails = null;

    if (tripId) {
      const trip = await Trip.findById(tripId);
      if (!trip) {
        return res.status(404).json({
          success: false,
          message: "Trip not found",
        });
      }

      tripDetails = {
        destination: trip.destination,
        location: trip.location,
      };

      // Validate week if provided
      if (weekId) {
        const week = trip.weeks.id(weekId);
        if (!week) {
          return res.status(404).json({
            success: false,
            message: "Week not found in the specified trip",
          });
        }

        weekDetails = {
          dates: {
            start: week.dates[0],
            end: week.dates[1],
          },
          price: week.price,
        };
      }
    }

    const couponData = {
      code: code.toUpperCase().trim(),
      type,
      value: Number(value),
      expiry: new Date(expiry),
      isActive: isActive ?? true,
      trip: tripId || null,
      week: weekId || null,
      tripDetails,
      weekDetails,
    };

    const coupon = await Coupon.create(couponData);

    // Populate the created coupon for response
    const populatedCoupon = await Coupon.findById(coupon._id).populate(
      "trip",
      "destination location"
    );

    res.status(201).json({
      success: true,
      message: "Coupon created successfully",
      coupon: populatedCoupon,
    });
  } catch (err) {
    console.error("Create coupon error:", err);
    res.status(500).json({
      success: false,
      message: "Server error: " + err.message,
    });
  }
};

// @desc Update coupon
const updateCoupon = async (req, res) => {
  try {
    const { id } = req.params;
    const { code, type, value, expiry, isActive, tripId, weekId } = req.body;

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Coupon ID is required",
      });
    }

    // Check if coupon exists
    const existingCoupon = await Coupon.findById(id);
    if (!existingCoupon) {
      return res.status(404).json({
        success: false,
        message: "Coupon not found",
      });
    }

    // Validate value if provided
    if (value !== undefined) {
      if (value <= 0) {
        return res.status(400).json({
          success: false,
          message: "Coupon value must be greater than 0",
        });
      }

      if (type === "percentage" && value > 100) {
        return res.status(400).json({
          success: false,
          message: "Percentage value cannot exceed 100%",
        });
      }
    }

    // Check for duplicate code if code is being updated
    if (code && code !== existingCoupon.code) {
      const duplicate = await Coupon.findOne({
        code: code.toUpperCase().trim(),
        _id: { $ne: id },
      });
      if (duplicate) {
        return res.status(400).json({
          success: false,
          message: "Coupon code already exists",
        });
      }
    }

    // Validate trip and week if provided
    let tripDetails = existingCoupon.tripDetails;
    let weekDetails = existingCoupon.weekDetails;
    let updatedTripId = existingCoupon.trip;
    let updatedWeekId = existingCoupon.week;

    if (tripId !== undefined) {
      if (tripId) {
        const trip = await Trip.findById(tripId);
        if (!trip) {
          return res.status(404).json({
            success: false,
            message: "Trip not found",
          });
        }

        updatedTripId = tripId;
        tripDetails = {
          destination: trip.destination,
          location: trip.location,
        };

        // Validate week if provided
        if (weekId) {
          const week = trip.weeks.id(weekId);
          if (!week) {
            return res.status(404).json({
              success: false,
              message: "Week not found in the specified trip",
            });
          }

          updatedWeekId = weekId;
          weekDetails = {
            dates: {
              start: week.dates[0],
              end: week.dates[1],
            },
            price: week.price,
          };
        } else {
          updatedWeekId = null;
          weekDetails = null;
        }
      } else {
        // If tripId is set to null, clear both trip and week details
        updatedTripId = null;
        updatedWeekId = null;
        tripDetails = null;
        weekDetails = null;
      }
    }

    // Handle weekId separately if only weekId is being updated without changing trip
    if (weekId !== undefined && tripId === undefined && existingCoupon.trip) {
      const trip = await Trip.findById(existingCoupon.trip);
      if (trip) {
        if (weekId) {
          const week = trip.weeks.id(weekId);
          if (!week) {
            return res.status(404).json({
              success: false,
              message: "Week not found in the specified trip",
            });
          }

          updatedWeekId = weekId;
          weekDetails = {
            dates: {
              start: week.dates[0],
              end: week.dates[1],
            },
            price: week.price,
          };
        } else {
          updatedWeekId = null;
          weekDetails = null;
        }
      }
    }

    const updateData = {
      ...req.body,
      ...(code && { code: code.toUpperCase().trim() }),
      ...(value !== undefined && { value: Number(value) }),
      ...(expiry && { expiry: new Date(expiry) }),
      // Update the actual reference fields
      trip: updatedTripId,
      week: updatedWeekId,
      tripDetails,
      weekDetails,
    };


    const updated = await Coupon.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    }).populate("trip", "destination location");


    res.json({
      success: true,
      message: "Coupon updated successfully",
      coupon: updated,
    });
  } catch (err) {
    console.error("Update coupon error:", err);
    res.status(500).json({
      success: false,
      message: "Server error: " + err.message,
    });
  }
};

// @desc Delete coupon
const deleteCoupon = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Coupon ID is required",
      });
    }

    const deleted = await Coupon.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Coupon not found",
      });
    }

    res.json({
      success: true,
      message: "Coupon deleted successfully",
    });
  } catch (err) {
    console.error("Delete coupon error:", err);
    res.status(500).json({
      success: false,
      message: "Server error: " + err.message,
    });
  }
};

// @desc Validate coupon
const validateCoupon = async (req, res) => {
  try {
    const { code, tripId, weekId } = req.body;

    if (!code) {
      return res.status(400).json({
        success: false,
        message: "Coupon code is required",
      });
    }

    const coupon = await Coupon.findOne({
      code: code.toUpperCase().trim(),
    }).populate("trip", "destination location");

    if (!coupon) {
      return res.status(404).json({
        success: false,
        message: "Coupon not found",
      });
    }

    // Check if coupon is valid
    if (!coupon.isValid()) {
      return res.status(400).json({
        success: false,
        message: coupon.isExpired
          ? "Coupon has expired"
          : "Coupon is not active",
      });
    }

    // Check if coupon applies to the specified trip/week
    if (coupon.trip && coupon.trip._id.toString() !== tripId) {
      return res.status(400).json({
        success: false,
        message: "This coupon is not valid for the selected trip",
      });
    }

    if (coupon.week && coupon.week.toString() !== weekId) {
      return res.status(400).json({
        success: false,
        message: "This coupon is not valid for the selected week",
      });
    }

    res.json({
      success: true,
      message: "Coupon is valid",
      coupon,
      discount: coupon.value,
      type: coupon.type,
    });
  } catch (err) {
    console.error("Validate coupon error:", err);
    res.status(500).json({
      success: false,
      message: "Server error: " + err.message,
    });
  }
};

module.exports = {
  getCoupons,
  createCoupon,
  updateCoupon,
  deleteCoupon,
  validateCoupon,
};
