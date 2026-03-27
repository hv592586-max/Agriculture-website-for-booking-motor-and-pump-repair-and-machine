const express = require("express");
const router = express.Router();
const { protect, allowRoles } = require("../middleware/authMiddleware");
const ServiceProvider = require("../models/ServiceProvider");

router.get("/services", protect, allowRoles("farmer"), async (req, res) => {
  try {
    const providers = await ServiceProvider.find({ status: "approved" }).populate("userId", "name phone email");
    res.json(providers);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
