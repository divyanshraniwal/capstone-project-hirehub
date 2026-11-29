import { Router } from "express";
import Application from "../models/Application.js";
import Job from "../models/Job.js";
import Notification from "../models/Notification.js";
import { protect, allow } from "../middleware/auth.js";
const router = Router();

router.post("/:jobId/apply", protect, allow("candidate"), async (req, res, next) => {
  try {
    const job = await Job.findOne({ _id: req.params.jobId, isActive: true });
    if (!job) return res.status(404).json({ message: "Job not found or inactive" });
    const application = await Application.create({
      candidate: req.user._id, job: job._id,
      resumeText: req.body.resumeText ?? req.user.profile?.resumeText,
      resumeLink: req.body.resumeLink ?? req.user.profile?.resumeLink,
      coverLetter: req.body.coverLetter || ""
    });
    res.status(201).json({ application });
  } catch (e) {
    if (e.code === 11000) return res.status(409).json({ message: "You have already applied for this job" });
    next(e);
  }
});
router.get("/mine", protect, allow("candidate"), async (req, res, next) => {
  try {
    const applications = await Application.find({ candidate: req.user._id }).populate("job").sort({ createdAt: -1 });
    res.json({ applications });
  } catch (e) { next(e); }
});
router.get("/job/:jobId", protect, allow("recruiter", "admin"), async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.jobId);
    if (!job) return res.status(404).json({ message: "Job not found" });
    if (req.user.role !== "admin" && !job.recruiter.equals(req.user._id)) return res.status(403).json({ message: "Not your job" });
    const applications = await Application.find({ job: job._id }).populate("candidate", "name email profile").sort({ createdAt: -1 });
    res.json({ applications });
  } catch (e) { next(e); }
});
router.patch("/:id/status", protect, allow("recruiter", "admin"), async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!["shortlisted", "rejected", "hired", "applied"].includes(status))
      return res.status(400).json({ message: "Invalid status" });
    const application = await Application.findById(req.params.id).populate("job");
    if (!application) return res.status(404).json({ message: "Application not found" });
    if (req.user.role !== "admin" && !application.job.recruiter.equals(req.user._id))
      return res.status(403).json({ message: "Not your application" });
    application.status = status; await application.save();
    const notification = await Notification.create({
      user: application.candidate, application: application._id,
      message: `Your application for "${application.job.title}" is now ${status}.`
    });
    req.app.get("io").to(`user:${application.candidate}`).emit("notification", notification);
    res.json({ application, notification });
  } catch (e) { next(e); }
});
export default router;
