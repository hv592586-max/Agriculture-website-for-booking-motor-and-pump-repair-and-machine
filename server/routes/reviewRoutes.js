const express = require("express");
const router = express.Router();
const { protect, allowRoles } = require("../middleware/authMiddleware");
const Review = require("../models/Review");
const ServiceProvider = require("../models/ServiceProvider");
const Booking = require("../models/Booking");

router.post("/", protect, allowRoles("farmer"), async (req, res) => {
  try {
    const { serviceProviderId, bookingId, rating, comment } = req.body;
    const booking = await Booking.findById(bookingId);
    if (!booking || booking.status !== "accepted")
      return res.status(400).json({ message: "Can only review accepted bookings" });
    const review = await Review.create({ farmerId: req.user._id, serviceProviderId, bookingId, rating, comment });
    const reviews = await Review.find({ serviceProviderId });
    const avg = reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length;
    await ServiceProvider.findByIdAndUpdate(serviceProviderId, { averageRating: avg.toFixed(1) });
    booking.status = "completed";
    await booking.save();
    res.status(201).json({ message: "Review submitted!", review });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get("/:providerId", async (req, res) => {
  try {
    const reviews = await Review.find({ serviceProviderId: req.params.providerId })
      .populate("farmerId", "name")
      .sort({ createdAt: -1 });
    res.json(reviews);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
