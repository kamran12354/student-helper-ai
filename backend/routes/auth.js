// const express = require("express");
// const router = express.Router();
// const User = require("../models/User");
// const bcrypt = require("bcrypt");
// const jwt = require("jsonwebtoken");

// router.post("/register", async (req, res) => {
//   const hashed = await bcrypt.hash(req.body.password, 10);
//   const user = new User({ email: req.body.email, password: hashed });
//   await user.save();
//   res.json({ msg: "User created" });
// });

// router.post("/login", async (req, res) => {
//   const user = await User.findOne({ email: req.body.email });
//   if (!user) return res.status(400).json({ msg: "User not found" });

//   const valid = await bcrypt.compare(req.body.password, user.password);
//   if (!valid) return res.status(400).json({ msg: "Wrong password" });

//   const token = jwt.sign({ id: user._id }, "secret");
//   res.json({ token });
// });

// module.exports = router;

const express = require("express");
const router = express.Router();
const User = require("../models/User");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

// REGISTER
router.post("/register", async (req, res) => {
  try {
    const existingUser = await User.findOne({ email: req.body.email });
    if (existingUser) {
      return res.status(400).json({ msg: "Email already registered" });
    }

    const hashed = await bcrypt.hash(req.body.password, 10);

    const user = new User({
      email: req.body.email,
      password: hashed,
    });

    await user.save();
    res.json({ msg: "User created" });
  } catch (error) {
    if (error.code === 11000) {
      // MongoDB duplicate key error code
      return res.status(400).json({ msg: "Email already registered" });
    }
    res.status(500).json({ msg: "Server error during registration", error: error.message });
  }
});

// LOGIN
router.post("/login", async (req, res) => {
  try {
    const user = await User.findOne({ email: req.body.email });

    if (!user) return res.status(400).json({ msg: "User not found" });

    const valid = await bcrypt.compare(req.body.password, user.password);

    if (!valid) return res.status(400).json({ msg: "Wrong password" });

    const token = jwt.sign({ id: user._id }, "secret");
    res.json({ token });
  } catch (error) {
    res.status(500).json({ msg: "Server error during login", error: error.message });
  }
});

// GET USER STATS (Count how many registered users exist)
router.get("/stats", async (req, res) => {
  try {
    const userCount = await User.countDocuments();
    res.json({ totalUsers: userCount });
  } catch (error) {
    res.status(500).json({ msg: "Server error", error: error.message });
  }
});

module.exports = router;