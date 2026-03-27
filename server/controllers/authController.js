// const User = require("../models/User");
// const ServiceProvider = require("../models/ServiceProvider");
// const jwt = require("jsonwebtoken");

// const generateToken = (id) =>
//   jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });

// const registerFarmer = async (req, res) => {
//   try {
//     const { name, email, password, phone } = req.body;
//     if (!name || !email || !password || !phone)
//       return res.status(400).json({ message: "All fields are required" });
//     const exists = await User.findOne({ email });
//     if (exists) return res.status(400).json({ message: "Email already exists" });
//     const user = await User.create({ name, email, password, phone, role: "farmer" });
//     res.status(201).json({
//       _id: user._id,
//       name: user.name,
//       email: user.email,
//       role: user.role,
//       token: generateToken(user._id),
//     });
//   } catch (err) {
//     res.status(500).json({ message: err.message });
//   }
// };

// const registerProvider = async (req, res) => {
//   try {
//     const { name, email, password, phone, location } = req.body;
//     if (!name || !email || !password || !phone || !location)
//       return res.status(400).json({ message: "All fields are required" });
//     const exists = await User.findOne({ email });
//     if (exists) return res.status(400).json({ message: "Email already exists" });
//     const user = await User.create({ name, email, password, phone, role: "serviceprovider" });
//     const photo = req.files?.photo ? req.files.photo[0].path : "";
//     const idProof = req.files?.idProof ? req.files.idProof[0].path : "";
//     // Parse services JSON string sent via FormData
//     let services = [];
//     if (req.body.services) {
//       try { services = JSON.parse(req.body.services); } catch (_) { services = []; }
//     }
//     await ServiceProvider.create({ userId: user._id, location, photo, idProof, services });
//     res.status(201).json({ message: "Registration successful! Waiting for admin approval." });
//   } catch (err) {
//     res.status(500).json({ message: err.message });
//   }
// };

// const loginUser = async (req, res) => {
//   try {
//     const { email, password } = req.body;
//     if (email === process.env.ADMIN_EMAIL && password === process.env.ADMIN_PASSWORD) {
//       return res.json({
//         _id: "admin",
//         name: "Admin",
//         email,
//         role: "admin",
//         token: jwt.sign({ id: "admin", role: "admin" }, process.env.JWT_SECRET, { expiresIn: "7d" }),
//       });
//     }
//     const user = await User.findOne({ email });
//     if (!user) return res.status(400).json({ message: "Invalid credentials" });
//     if (user.isBanned) return res.status(403).json({ message: "Your account has been banned" });
//     const match = await user.matchPassword(password);
//     if (!match) return res.status(400).json({ message: "Invalid credentials" });
//     if (user.role === "serviceprovider") {
//       const provider = await ServiceProvider.findOne({ userId: user._id });
//       if (provider?.status === "pending")
//         return res.status(403).json({ message: "Your account is pending admin approval" });
//       if (provider?.status === "rejected")
//         return res.status(403).json({ message: `Your account was rejected: ${provider.rejectionReason}` });
//     }
//     res.json({
//       _id: user._id,
//       name: user.name,
//       email: user.email,
//       role: user.role,
//       token: generateToken(user._id),
//     });
//   } catch (err) {
//     res.status(500).json({ message: err.message });
//   }
// };

// module.exports = { registerFarmer, registerProvider, loginUser };



const User = require("../models/User");
const ServiceProvider = require("../models/ServiceProvider");
const jwt = require("jsonwebtoken");

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });

const registerFarmer = async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;
    if (!name || !email || !password || !phone)
      return res.status(400).json({ message: "All fields are required" });
    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ message: "Email already exists" });
    const user = await User.create({ name, email, password, phone, role: "farmer" });
    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user._id),
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const registerProvider = async (req, res) => {
  try {
    const { name, email, password, phone, location } = req.body;
    if (!name || !email || !password || !phone || !location)
      return res.status(400).json({ message: "All fields are required" });
    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ message: "Email already exists" });
    const user = await User.create({ name, email, password, phone, role: "serviceprovider" });
    const photo = req.files?.photo ? req.files.photo[0].filename : "";
    const idProof = req.files?.idProof ? req.files.idProof[0].filename : "";
    // Parse services JSON string sent via FormData
    let services = [];
    if (req.body.services) {
      try { services = JSON.parse(req.body.services); } catch (_) { services = []; }
    }
    await ServiceProvider.create({ userId: user._id, location, photo, idProof, services });
    res.status(201).json({ message: "Registration successful! Waiting for admin approval." });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (email === process.env.ADMIN_EMAIL && password === process.env.ADMIN_PASSWORD) {
      return res.json({
        _id: "admin",
        name: "Admin",
        email,
        role: "admin",
        token: jwt.sign({ id: "admin", role: "admin" }, process.env.JWT_SECRET, { expiresIn: "7d" }),
      });
    }
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "Invalid credentials" });
    if (user.isBanned) return res.status(403).json({ message: "Your account has been banned" });
    const match = await user.matchPassword(password);
    if (!match) return res.status(400).json({ message: "Invalid credentials" });
    if (user.role === "serviceprovider") {
      const provider = await ServiceProvider.findOne({ userId: user._id });
      if (provider?.status === "pending")
        return res.status(403).json({ message: "Your account is pending admin approval" });
      if (provider?.status === "rejected")
        return res.status(403).json({ message: `Your account was rejected: ${provider.rejectionReason}` });
    }
    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user._id),
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { registerFarmer, registerProvider, loginUser };
