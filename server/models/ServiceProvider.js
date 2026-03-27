const mongoose = require("mongoose");

const serviceSchema = new mongoose.Schema({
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
  price: { type: Number, required: true },
  availability: { type: String, required: true },
  description: { type: String },
});

const serviceProviderSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    location: { type: String, required: true },
    photo: { type: String, default: "" },
    idProof: { type: String, default: "" },
    services: [serviceSchema],
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
    rejectionReason: { type: String, default: "" },
    averageRating: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model("ServiceProvider", serviceProviderSchema);
