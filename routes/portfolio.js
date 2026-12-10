const express = require("express");
const Profile = require("../models/Profile");
const CV = require("../models/CV");
const Project = require("../models/Project");
const Experience = require("../models/Experience");

const router = express.Router();

router.get("/cv", async (req, res, next) => {
  try {
    const cv = await CV.findById("current").select("data");
    if (!cv) return res.status(404).json({ message: "No CV has been uploaded yet." });

    res.set({
      "Cache-Control": "no-store",
      "Content-Disposition": 'inline; filename="Suyog_Upadhyay_Pandit_CV.pdf"'
    });
    res.type("application/pdf").send(cv.data);
  } catch (error) {
    next(error);
  }
});

router.get("/", async (req, res, next) => {
  try {
    const [profile, projects, experiences, currentCv] = await Promise.all([
      Profile.findOne().lean(),
      Project.find().sort({ featured: -1, order: 1, createdAt: -1 }).lean(),
      Experience.find().sort({ current: -1, order: 1, startDate: -1 }).lean(),
      CV.exists({ _id: "current" })
    ]);
    if (profile) {
      profile.cvUrl = currentCv
        ? "/api/portfolio/cv"
        : "/uploads/Suyog_Upadhyay_Pandit_CV.pdf";
    }
    res.json({
      profile: profile || null,
      projects,
      experiences
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
