
const express = require("express");
const multer = require("multer");
const { PDFParse } = require("pdf-parse");

const Career = require("../models/Career");
const ResumeAnalysis = require("../models/ResumeAnalysis");
const { requireLogin } = require("../middleware/authMiddleware");

const router = express.Router();

// Configure PDF upload
const storage = multer.memoryStorage();

const upload = multer({
    storage: storage,

    limits: {
        fileSize: 5 * 1024 * 1024
    },

    fileFilter: (req, file, cb) => {
        if (file.mimetype === "application/pdf") {
            cb(null, true);
        } else {
            cb(new Error("Only PDF resumes are allowed."));
        }
    }
});

// Analyze and save resume
router.post(
    "/analyze",
    requireLogin,
    upload.single("resume"),
    async (req, res) => {

        try {

            // Check uploaded file
            if (!req.file) {
                return res.status(400).json({
                    message: "Please upload your resume."
                });
            }

            const { careerTitle } = req.body;

            if (!careerTitle) {
                return res.status(400).json({
                    message: "Please select a career."
                });
            }

            // Find selected career
            const career = await Career.findOne({
                title: careerTitle
            });

            if (!career) {
                return res.status(404).json({
                    message: "Career not found."
                });
            }

            // Extract text from PDF
            const parser = new PDFParse({
                data: req.file.buffer
            });

            let resumeText;

            try {
                const data = await parser.getText();
                resumeText = data.text.toLowerCase();
            } finally {
                await parser.destroy();
            }

            if (!resumeText.trim()) {
                return res.status(400).json({
                    message: "Could not extract text from this PDF. Please upload a text-based resume."
                });
            }

            // Compare resume skills with required skills
            const matchedSkills = career.skills.filter(skill =>
                resumeText.includes(skill.toLowerCase())
            );

            const missingSkills = career.skills.filter(skill =>
                !matchedSkills.includes(skill)
            );

            // Calculate job match percentage
            const totalSkills = career.skills.length;

            const matchPercentage = totalSkills
                ? Math.round(
                    (matchedSkills.length / totalSkills) * 100
                )
                : 0;

            // Save analysis results in MongoDB
            const savedAnalysis = await ResumeAnalysis.create({

                user: req.session.user.id,

                career: career.title,

                totalSkills: totalSkills,

                matchedSkills: matchedSkills,

                missingSkills: missingSkills,

                matchPercentage: matchPercentage

            });

            // Send response
            res.status(201).json({

                message: "Resume analyzed and saved successfully.",

                analysisId: savedAnalysis._id,

                career: career.title,

                totalSkills: totalSkills,

                matchedSkills: matchedSkills,

                missingSkills: missingSkills,

                matchPercentage: matchPercentage

            });

        } catch (error) {

            console.error("Resume analysis error:", error);

            res.status(500).json({
                message: "Could not analyze and save resume.",
                error: error.message
            });

        }
    }
);
// Get student's resume analysis history
router.get("/history", requireLogin, async (req, res) => {
    try {

        const history = await ResumeAnalysis.find({
            user: req.session.user.id
        }).sort({ analyzedAt: -1 });

        res.json({
            message: "Resume history loaded successfully.",
            total: history.length,
            history: history
        });

    } catch (error) {

        console.error("Resume history error:", error);

        res.status(500).json({
            message: "Could not load resume history."
        });

    }
});
module.exports = router;
