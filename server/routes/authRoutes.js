// authRoutes.js
const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const { registerFarmer, registerProvider, loginUser } = require("../controllers/authController");

// Ensure uploads folder exists
const uploadsDir = path.join(__dirname, "../uploads");
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

const storage = multer.diskStorage({
  destination: uploadsDir,
  filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname)),
});
const upload = multer({ storage });

router.post("/register/farmer", registerFarmer);
router.post("/register/provider", upload.fields([{ name: "photo" }, { name: "idProof" }]), registerProvider);
router.post("/login", loginUser);

module.exports = router;
