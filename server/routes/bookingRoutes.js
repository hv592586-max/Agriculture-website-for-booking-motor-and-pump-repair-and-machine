const express = require("express");
const router = express.Router();
const { protect, allowRoles } = require("../middleware/authMiddleware");
const { createBooking, getMyBookings, cancelBooking, getProviderBookings, updateBookingStatus, getAllBookings } = require("../controllers/bookingController");

router.post("/", protect, allowRoles("farmer"), createBooking);
router.get("/my", protect, allowRoles("farmer"), getMyBookings);
router.put("/cancel/:id", protect, allowRoles("farmer"), cancelBooking);
router.get("/provider", protect, allowRoles("serviceprovider"), getProviderBookings);
router.put("/status/:id", protect, allowRoles("serviceprovider"), updateBookingStatus);
router.get("/all", protect, allowRoles("admin"), getAllBookings);

module.exports = router;
