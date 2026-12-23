const mongoose = require("mongoose");

const resumeAnalysisSchema = new mongoose.Schema({

    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    career: {
        type: String,
        required: true
    },

    totalSkills: {
        type: Number,
        required: true
    },

    matchedSkills: {
        type: [String],
        default: []
    },

    missingSkills: {
        type: [String],
        default: []
    },

    matchPercentage: {
        type: Number,
        required: true
    },

    analyzedAt: {
        type: Date,
        default: Date.now
    }

});

module.exports = mongoose.model(
    "ResumeAnalysis",
    resumeAnalysisSchema
);