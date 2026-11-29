import { Router } from "express";
import Job from "../models/Job.js";
import Application from "../models/Application.js";
import { protect, allow } from "../middleware/auth.js";
const router = Router();

router.get("/", async (req, res, next) => {
  try {
    const { search = "", location = "", type = "", page = 1, limit = 8 } = req.query;
    const filter = { isActive: true };
    if (search) filter.title = { $regex: search, $options: "i" };
    if (location) filter.location = { $regex: location, $options: "i" };
    if (type) filter.type = type;
    const p = Math.max(1, Number(page)), l = Math.min(50, Math.max(1, Number(limit)));
    const [jobs, total] = await Promise.all([
      Job.find(filter).populate("recruiter", "name").sort({ createdAt: -1 }).skip((p - 1) * l).limit(l),
      Job.countDocuments(filter)
    ]);
    res.json({ jobs, page: p, pages: Math.ceil(total / l), total });
  } catch (e) { next(e); }
});
router.post("/", protect, allow("recruiter", "admin"), async (req, res, next) => {
  try {
    const { title, company, location, type, description } = req.body;
    if (!title || !company || !location || !type || !description)
      return res.status(400).json({ message: "Please fill all required job fields" });
    const job = await Job.create({ ...req.body, recruiter: req.user._id });
    res.status(201).json({ job });
  } catch (e) { next(e); }
});
router.patch("/:id", protect, allow("recruiter", "admin"), async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: "Job not found" });
    if (req.user.role !== "admin" && !job.recruiter.equals(req.user._id)) return res.status(403).json({ message: "Not your job" });
    const fields = ["title","company","location","type","description","requirements","salary","isActive"];
    fields.forEach(k => { if (req.body[k] !== undefined) job[k] = req.body[k]; });
    await job.save(); res.json({ job });
  } catch (e) { next(e); }
});
router.delete("/:id", protect, allow("recruiter", "admin"), async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: "Job not found" });
    if (req.user.role !== "admin" && !job.recruiter.equals(req.user._id)) return res.status(403).json({ message: "Not your job" });
    await job.deleteOne(); res.json({ message: "Job deleted" });
  } catch (e) { next(e); }
});
router.get("/mine/summary", protect, allow("recruiter", "admin"), async (req, res, next) => {
  try {
    const jobs = await Job.find(req.user.role === "admin" ? {} : { recruiter: req.user._id }).select("_id title company");
    const ids = jobs.map(j => j._id);
    const [total, statuses] = await Promise.all([
      Application.countDocuments({ job: { $in: ids } }),
      Application.aggregate([{ $match: { job: { $in: ids } } }, { $group: { _id: "$status", count: { $sum: 1 } } }])
    ]);
    const perJob = await Application.aggregate([
      { $match: { job: { $in: ids } } }, { $group: { _id: "$job", count: { $sum: 1 } } }
    ]);
    res.json({ jobs, totalApplications: total, statusCounts: Object.fromEntries(statuses.map(s => [s._id, s.count])),
      applicationsPerJob: perJob.map(x => ({ job: jobs.find(j => j._id.equals(x._id))?.title || "Job", count: x.count })) });
  } catch (e) { next(e); }
});
export default router;
