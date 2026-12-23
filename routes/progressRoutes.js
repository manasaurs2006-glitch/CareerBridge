const express = require("express");
const Progress = require("../models/Progress");
const User = require("../models/User");
const { requireLogin } = require("../middleware/authMiddleware");
const router = express.Router();

router.get("/", requireLogin, async (req, res) => {
  try {
    const items = await Progress.find({ user: req.session.user.id }).sort({ skill: 1 });
    const total = items.length;
    const completed = items.filter(item => item.completed).length;
    res.json({ items, total, completed, percentage: total ? Math.round(completed / total * 100) : 0 });
  } catch (error) {
    res.status(500).json({ message: "Could not load progress." });
  }
});

router.post("/", requireLogin, async (req, res) => {
  try {
    const skill = (req.body.skill || "").trim();
    if (!skill) return res.status(400).json({ message: "Enter a skill name." });
    const item = await Progress.findOneAndUpdate(
      { user: req.session.user.id, skill },
      { $setOnInsert: { user: req.session.user.id, skill, completed: false } },
      { new: true, upsert: true }
    );
    res.status(201).json(item);
  } catch (error) {
    res.status(500).json({ message: "Could not add skill.", error: error.message });
  }
});

router.patch("/:id", requireLogin, async (req, res) => {
  try {
    const item = await Progress.findOne({ _id: req.params.id, user: req.session.user.id });
    if (!item) return res.status(404).json({ message: "Skill not found." });
    item.completed = Boolean(req.body.completed);
    await item.save();
    res.json(item);
  } catch (error) {
    res.status(500).json({ message: "Could not update skill." });
  }
});

router.delete("/:id", requireLogin, async (req, res) => {
  try {
    const result = await Progress.deleteOne({ _id: req.params.id, user: req.session.user.id });
    if (!result.deletedCount) return res.status(404).json({ message: "Skill not found." });
    res.json({ message: "Skill deleted." });
  } catch (error) {
    res.status(500).json({ message: "Could not delete skill." });
  }
});

module.exports = router;
