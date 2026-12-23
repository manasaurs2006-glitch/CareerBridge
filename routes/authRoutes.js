const express = require("express");
const bcrypt = require("bcrypt");
const User = require("../models/User");
const router = express.Router();

router.post("/register", async (req, res) => {
  try {
    const { name, email, password, department, year } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: "Name, email and password are required." });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: "Password must contain at least 6 characters." });
    }
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) return res.status(409).json({ message: "Email is already registered." });

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      name, email, password: hashedPassword, department, year, skills: []
    });
    req.session.user = { id: user._id, name: user.name, email: user.email, role: user.role };
    res.status(201).json({ message: "Registration successful.", user: req.session.user });
  } catch (error) {
    res.status(500).json({ message: "Registration failed.", error: error.message });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: (email || "").toLowerCase() });
    if (!user || !(await bcrypt.compare(password || "", user.password))) {
      return res.status(401).json({ message: "Invalid email or password." });
    }
    req.session.user = { id: user._id, name: user.name, email: user.email, role: user.role };
    res.json({ message: "Login successful.", user: req.session.user });
  } catch (error) {
    res.status(500).json({ message: "Login failed.", error: error.message });
  }
});

router.get("/me", (req, res) => {
  res.json({ user: req.session.user || null });
});

router.post("/logout", (req, res) => {
  req.session.destroy(() => {
    res.clearCookie("careerbridge.sid");
    res.json({ message: "Logged out successfully." });
  });
});

module.exports = router;
