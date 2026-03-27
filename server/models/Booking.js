const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema(
  {
    farmerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    serviceProviderId: { type: mongoose.Schema.Types.ObjectId, ref: "ServiceProvider", required: true },
    serviceType: {
      type: String,
      enum: [
        "tractor",
        "crop-cutting-machine",
        "labour",
        "motor-mechanic",
        "pump-mechanic",
        "bore-well-drilling",
        "bore-well-removal",
        "irrigation-pipe-laying",
        "pesticide-spraying",
        "soil-testing",
        "fertilizer-supply",
        "seed-supply",
        "land-levelling",
        "threshing-machine",
        "transportation"
      ],
      required: true,
    },
    date: { type: String, required: true },
    time: { type: String, required: true },
    location: { type: String, required: true },
    description: { type: String },
    status: {
      type: String,
      enum: ["pending", "accepted", "rejected", "cancelled", "completed"],
      default: "pending",
    },
    paymentMethod: { type: String, default: "Cash on Delivery" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Booking", bookingSchema);
