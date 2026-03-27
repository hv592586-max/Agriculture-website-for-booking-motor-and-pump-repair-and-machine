const express = require("express");
const router = express.Router();
const { protect, allowRoles } = require("../middleware/authMiddleware");
const ServiceProvider = require("../models/ServiceProvider");
const User = require("../models/User");

router.get("/providers", protect, allowRoles("admin"), async (req, res) => {
  try {
    const providers = await ServiceProvider.find().populate("userId", "name email phone");
    res.json(providers);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put("/providers/:id", protect, allowRoles("admin"), async (req, res) => {
  try {
    const { status, rejectionReason } = req.body;
    const provider = await ServiceProvider.findByIdAndUpdate(
      req.params.id,
      { status, rejectionReason: rejectionReason || "" },
      { new: true }
    );
    const io = req.app.get("io");
    const message = status === "approved"
      ? "Your account has been approved! You can now login."
      : `Your account was rejected: ${rejectionReason}`;
    io.sendToUser(provider.userId.toString(), "accountStatus", { message, status });
    res.json({ message: `Provider ${status} successfully` });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get("/farmers", protect, allowRoles("admin"), async (req, res) => {
  try {
    const farmers = await User.find({ role: "farmer" }).select("-password");
    res.json(farmers);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put("/ban/:id", protect, allowRoles("admin"), async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    user.isBanned = !user.isBanned;
    await user.save();
    res.json({ message: `User ${user.isBanned ? "banned" : "unbanned"} successfully` });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get("/stats", protect, allowRoles("admin"), async (req, res) => {
  try {
    const totalFarmers = await User.countDocuments({ role: "farmer" });
    const totalProviders = await ServiceProvider.countDocuments();
    const approved = await ServiceProvider.countDocuments({ status: "approved" });
    const pending = await ServiceProvider.countDocuments({ status: "pending" });
    const rejected = await ServiceProvider.countDocuments({ status: "rejected" });
    res.json({ totalFarmers, totalProviders, approved, pending, rejected });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
