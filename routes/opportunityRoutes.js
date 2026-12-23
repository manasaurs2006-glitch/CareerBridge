const express = require("express");
const Opportunity = require("../models/Opportunity");
const { requireLogin } = require("../middleware/authMiddleware");
const router = express.Router();

router.get("/", requireLogin, async (req, res) => {
  try {
    res.json(await Opportunity.find().sort({ createdAt: -1 }));
  } catch (error) {
    res.status(500).json({ message: "Could not load opportunities." });
  }
});

router.post("/seed", async (req, res) => {
  try {
    const samples = [
      { title: "Web Development Intern", company: "Tech Solutions", type: "Internship", location: "Mysuru / Remote", description: "Assist with frontend and backend web development." },
      { title: "Data Analyst Intern", company: "Insight Labs", type: "Internship", location: "Bengaluru", description: "Work with datasets, SQL queries and reports." },
      { title: "Junior Software Developer", company: "NextGen Systems", type: "Job", location: "Bengaluru", description: "Contribute to software development projects." }
    ];
    for (const item of samples) {
      await Opportunity.updateOne({ title: item.title, company: item.company }, { $set: item }, { upsert: true });
    }
    res.json({ message: "Sample opportunities added." });
  } catch (error) {
    res.status(500).json({ message: "Seeding failed.", error: error.message });
  }
});

module.exports = router;
