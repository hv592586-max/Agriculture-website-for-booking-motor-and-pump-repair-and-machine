const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const Message = require("../models/Message");
const Booking = require("../models/Booking");
const ServiceProvider = require("../models/ServiceProvider");

// Get messages for a booking
router.get("/:bookingId", protect, async (req, res) => {
  try {
    const messages = await Message.find({ bookingId: req.params.bookingId })
      .populate("senderId", "name role")
      .sort({ createdAt: 1 });
    // Mark messages as read for current user
    await Message.updateMany(
      { bookingId: req.params.bookingId, receiverId: req.user._id, read: false },
      { read: true }
    );
    res.json(messages);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Send a message
router.post("/", protect, async (req, res) => {
  try {
    const { bookingId, text } = req.body;
    const booking = await Booking.findById(bookingId).populate({
      path: "serviceProviderId",
      select: "userId",
    });
    if (!booking) return res.status(404).json({ message: "Booking not found" });

    const farmerId = booking.farmerId.toString();
    const providerUserId = booking.serviceProviderId.userId.toString();
    const senderId = req.user._id.toString();

    // Determine receiver
    let receiverId;
    if (senderId === farmerId) receiverId = providerUserId;
    else if (senderId === providerUserId) receiverId = farmerId;
    else return res.status(403).json({ message: "Not authorized" });

    const message = await Message.create({ bookingId, senderId: req.user._id, receiverId, text });
    const populated = await message.populate("senderId", "name role");

    // Real-time notification via socket
    const io = req.app.get("io");
    io.sendToUser(receiverId, "newMessage", {
      message: populated,
      bookingId,
    });

    res.status(201).json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get unread count per booking for current user
router.get("/unread/counts", protect, async (req, res) => {
  try {
    const counts = await Message.aggregate([
      { $match: { receiverId: req.user._id, read: false } },
      { $group: { _id: "$bookingId", count: { $sum: 1 } } },
    ]);
    const result = {};
    counts.forEach((c) => { result[c._id.toString()] = c.count; });
    res.json(result);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
