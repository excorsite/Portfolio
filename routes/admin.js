const express = require("express");
const multer = require("multer");
const requireAuth = require("../middleware/auth");
const Profile = require("../models/Profile");
const CV = require("../models/CV");
const Project = require("../models/Project");
const Experience = require("../models/Experience");
const Message = require("../models/Message");

const router = express.Router();
router.use(requireAuth);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 4 * 1024 * 1024 }
});

router.get("/dashboard", async (req, res, next) => {
  try {
    const [profile, projects, experiences, messages, unread, currentCv] = await Promise.all([
      Profile.findOne(),
      Project.find(),
      Experience.find(),
      Message.find().sort({ createdAt: -1 }),
      Message.countDocuments({ read: false }),
      CV.exists({ _id: "current" })
    ]);
    if (profile) {
      profile.cvUrl = currentCv
        ? "/api/portfolio/cv"
        : "/uploads/Suyog_Upadhyay_Pandit_CV.pdf";
    }
    res.json({ profile, projects, experiences, messages, unread });
  } catch (error) {
    next(error);
  }
});

router.put("/profile", async (req, res, next) => {
  try {
    const allowed = ["name", "title", "bio", "location", "email", "phone", "github", "linkedin", "website", "cvUrl", "skills"];
    const updates = Object.fromEntries(Object.entries(req.body).filter(([key]) => allowed.includes(key)));
    if (typeof updates.skills === "string") updates.skills = updates.skills.split(",").map((item) => item.trim()).filter(Boolean);
    const profile = await Profile.findOneAndUpdate({}, updates, { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true });
    res.json(profile);
  } catch (error) {
    next(error);
  }
});

router.post("/cv", upload.single("cv"), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ message: "A PDF CV is required" });
    if (!req.file.buffer.subarray(0, 1024).toString("latin1").includes("%PDF-")) {
      return res.status(400).json({ message: "The uploaded file is not a valid PDF." });
    }

    const cvUrl = "/api/portfolio/cv";
    await CV.findByIdAndUpdate("current", { data: req.file.buffer }, {
      new: true,
      upsert: true,
      runValidators: true,
      setDefaultsOnInsert: true
    });
    const profile = await Profile.findOneAndUpdate({}, { cvUrl }, { new: true, upsert: true, setDefaultsOnInsert: true });
    res.json({ cvUrl, profile });
  } catch (error) {
    next(error);
  }
});

router.post("/projects", async (req, res, next) => {
  try {
    res.status(201).json(await Project.create(req.body));
  } catch (error) {
    next(error);
  }
});

router.put("/projects/:id", async (req, res, next) => {
  try {
    const project = await Project.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!project) return res.status(404).json({ message: "Project not found" });
    res.json(project);
  } catch (error) {
    next(error);
  }
});

router.delete("/projects/:id", async (req, res, next) => {
  try {
    const project = await Project.findByIdAndDelete(req.params.id);
    if (!project) return res.status(404).json({ message: "Project not found" });
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

router.post("/experiences", async (req, res, next) => {
  try {
    res.status(201).json(await Experience.create(req.body));
  } catch (error) {
    next(error);
  }
});

router.put("/experiences/:id", async (req, res, next) => {
  try {
    const experience = await Experience.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!experience) return res.status(404).json({ message: "Experience not found" });
    res.json(experience);
  } catch (error) {
    next(error);
  }
});

router.delete("/experiences/:id", async (req, res, next) => {
  try {
    const experience = await Experience.findByIdAndDelete(req.params.id);
    if (!experience) return res.status(404).json({ message: "Experience not found" });
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

router.patch("/messages/:id/read", async (req, res, next) => {
  try {
    const message = await Message.findByIdAndUpdate(req.params.id, { read: true }, { new: true });
    if (!message) return res.status(404).json({ message: "Message not found" });
    res.json(message);
  } catch (error) {
    next(error);
  }
});

router.delete("/messages/:id", async (req, res, next) => {
  try {
    const message = await Message.findByIdAndDelete(req.params.id);
    if (!message) return res.status(404).json({ message: "Message not found" });
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

module.exports = router;
