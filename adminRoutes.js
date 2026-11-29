import { Router } from "express";
import User from "../models/User.js";
import Job from "../models/Job.js";
import Application from "../models/Application.js";
import { protect, allow } from "../middleware/auth.js";
const router = Router();
router.get("/overview", protect, allow("admin"), async (_req, res, next) => {
  try {
    const [users, jobs, applications] = await Promise.all([
      User.countDocuments(), Job.countDocuments(), Application.countDocuments()
    ]);
    res.json({ users, jobs, applications });
  } catch (e) { next(e); }
});
router.get("/users", protect, allow("admin"), async (_req, res, next) => {
  try { res.json({ users: await User.find().select("-password").sort({ createdAt: -1 }) }); }
  catch (e) { next(e); }
});
router.patch("/users/:id/role", protect, allow("admin"), async (req, res, next) => {
  try {
    if (!["candidate", "recruiter", "admin"].includes(req.body.role)) return res.status(400).json({ message: "Invalid role" });
    const user = await User.findByIdAndUpdate(req.params.id, { role: req.body.role }, { new: true }).select("-password");
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json({ user });
  } catch (e) { next(e); }
});
export default router;
