// controllers/referralController.js
const Referral = require("../models/referralModel");

// @desc Get all referrals
const getReferrals = async (req, res) => {
  try {
    const referrals = await Referral.find();
    res.json({ referrals });
  } catch (err) {
    console.error("Get referrals error:", err);
    res.status(500).json({ message: "Server error: " + err.message });
  }
};

// @desc Create referral
const createReferral = async (req, res) => {
  try {
    const { name, link, discount, agentCredit, expiry, isActive, pageType } =
      req.body;

    // Validate required fields
    if (!name || !link || !discount || !agentCredit || !expiry || !pageType) {
      return res.status(400).json({ message: "Required fields are missing" });
    }

    // Check if referral link already exists
    const existing = await Referral.findOne({ link });
    if (existing) {
      return res.status(400).json({ message: "Referral link already exists" });
    }

    const referral = await Referral.create({
      name,
      link,
      discount,
      agentCredit,
      expiry,
      isActive: isActive ?? true,
      pageType,
    });

    res
      .status(201)
      .json({ message: "Referral created successfully", referral });
  } catch (err) {
    console.error("Create referral error:", err);
    res.status(500).json({ message: "Server error: " + err.message });
  }
};

// @desc Update referral
const updateReferral = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({ message: "Referral ID is required" });
    }

    const updated = await Referral.findByIdAndUpdate(id, req.body, {
      new: true,
    });

    if (!updated) {
      return res.status(404).json({ message: "Referral not found" });
    }

    res.json({ message: "Referral updated successfully", referral: updated });
  } catch (err) {
    console.error("Update referral error:", err);
    res.status(500).json({ message: "Server error: " + err.message });
  }
};

// @desc Delete referral
const deleteReferral = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({ message: "Referral ID is required" });
    }

    const deleted = await Referral.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({ message: "Referral not found" });
    }

    res.json({ message: "Referral deleted successfully" });
  } catch (err) {
    console.error("Delete referral error:", err);
    res.status(500).json({ message: "Server error: " + err.message });
  }
};

module.exports = {
  getReferrals,
  createReferral,
  updateReferral,
  deleteReferral,
};
