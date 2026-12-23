const mongoose = require("mongoose");

const opportunitySchema = new mongoose.Schema({
  title: { type: String, required: true },
  company: { type: String, required: true },
  type: { type: String, enum: ["Internship", "Job"], default: "Internship" },
  location: { type: String, default: "Not specified" },
  description: { type: String, default: "" },
  applyUrl: { type: String, default: "" }
}, { timestamps: true });

module.exports = mongoose.model("Opportunity", opportunitySchema);
