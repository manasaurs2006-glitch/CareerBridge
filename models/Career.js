const mongoose = require("mongoose");

const careerSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  skills: [{ type: String }],
  category: { type: String, default: "Technology" }
}, { timestamps: true });

module.exports = mongoose.model("Career", careerSchema);
