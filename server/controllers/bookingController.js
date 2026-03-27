const Booking = require("../models/Booking");
const ServiceProvider = require("../models/ServiceProvider");

const createBooking = async (req, res) => {
  try {
    const { serviceProviderId, serviceType, date, time, location, description } = req.body;
    const booking = await Booking.create({ farmerId: req.user._id, serviceProviderId, serviceType, date, time, location, description });
    const provider = await ServiceProvider.findById(serviceProviderId);
    const io = req.app.get("io");
    io.sendToUser(provider.userId.toString(), "newBooking", { message: `New booking request for ${serviceType}`, bookingId: booking._id });
    res.status(201).json({ message: "Booking request sent!", booking });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ farmerId: req.user._id })
      .populate({ path: "serviceProviderId", populate: { path: "userId", select: "name phone" } })
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: "Booking not found" });
    if (booking.farmerId.toString() !== req.user._id.toString())
      return res.status(403).json({ message: "Not authorized" });
    if (booking.status !== "pending")
      return res.status(400).json({ message: "Only pending bookings can be cancelled" });
    booking.status = "cancelled";
    await booking.save();
    const provider = await ServiceProvider.findById(booking.serviceProviderId);
    const io = req.app.get("io");
    io.sendToUser(provider.userId.toString(), "bookingCancelled", { message: "A farmer cancelled their booking" });
    res.json({ message: "Booking cancelled successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getProviderBookings = async (req, res) => {
  try {
    const provider = await ServiceProvider.findOne({ userId: req.user._id });
    const bookings = await Booking.find({ serviceProviderId: provider._id })
      .populate("farmerId", "name phone")
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const updateBookingStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: "Booking not found" });

    const allowedTransitions = {
      accepted: ["pending"],
      rejected: ["pending"],
      completed: ["accepted"],
    };
    if (allowedTransitions[status] && !allowedTransitions[status].includes(booking.status)) {
      return res.status(400).json({ message: `Cannot mark as ${status} when booking is ${booking.status}` });
    }

    booking.status = status;
    await booking.save();
    const io = req.app.get("io");
    io.sendToUser(booking.farmerId.toString(), "bookingUpdated", { message: `Your booking has been ${status}!`, status });
    res.json({ message: `Booking ${status} successfully` });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getAllBookings = async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate("farmerId", "name email")
      .populate({ path: "serviceProviderId", populate: { path: "userId", select: "name email" } })
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { createBooking, getMyBookings, cancelBooking, getProviderBookings, updateBookingStatus, getAllBookings };
