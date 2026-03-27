const express = require("express");
const router = express.Router();
const { protect, allowRoles } = require("../middleware/authMiddleware");
const ServiceProvider = require("../models/ServiceProvider");

router.get("/profile", protect, allowRoles("serviceprovider"), async (req, res) => {
  try {
    const provider = await ServiceProvider.findOne({ userId: req.user._id }).populate("userId", "name phone email");
    res.json(provider);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put("/services", protect, allowRoles("serviceprovider"), async (req, res) => {
  try {
    const { services, location } = req.body;
    const provider = await ServiceProvider.findOneAndUpdate(
      { userId: req.user._id },
      { services, location },
      { new: true }
    );
    res.json({ message: "Services updated!", provider });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
