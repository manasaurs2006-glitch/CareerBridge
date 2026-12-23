const express = require("express");
const Career = require("../models/Career");
const { requireLogin } = require("../middleware/authMiddleware");
const router = express.Router();

router.get("/", requireLogin, async (req, res) => {
  try {
    res.json(await Career.find().sort({ title: 1 }));
  } catch (error) {
    res.status(500).json({ message: "Could not load careers." });
  }
});

router.post("/seed", async (req, res) => {
  try {
    const samples = [
      { title: "Full Stack Developer", category: "Software Development", description: "Build complete web applications, from user interfaces to server-side services.", skills: ["HTML", "CSS", "JavaScript", "Node.js", "Express.js", "MongoDB"] },
      { title: "Data Analyst", category: "Data", description: "Collect, clean and interpret data to support business decisions.", skills: ["SQL", "Excel", "Python", "Statistics", "Data Visualization"] },
      { title: "Cybersecurity Analyst", category: "Security", description: "Help protect systems, networks and information from security threats.", skills: ["Networking", "Linux", "Security Basics", "Python", "Risk Assessment"] },
      { title: "Cloud Engineer", category: "Cloud", description: "Build, deploy and maintain applications and infrastructure in the cloud.", skills: ["Linux", "Networking", "AWS", "Docker", "CI/CD"] }
    ];
    for (const item of samples) {
      await Career.updateOne({ title: item.title }, { $set: item }, { upsert: true });
    }
    res.json({ message: "Sample careers added." });
  } catch (error) {
    res.status(500).json({ message: "Seeding failed.", error: error.message });
  }
});

module.exports = router;
