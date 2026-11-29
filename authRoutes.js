import { Router } from "express";
import bcrypt from "bcryptjs";
import User from "../models/User.js";
import { protect } from "../middleware/auth.js";
import { makeToken, safeUser } from "../utils/token.js";
const router = Router();

router.post("/register", async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password) return res.status(400).json({ message: "Name, email and password are required" });
    if (password.length < 6) return res.status(400).json({ message: "Password must be at least 6 characters" });
    const normalizedRole = role === "recruiter" ? "recruiter" : "candidate";
    const exists = await User.findOne({ email: email.toLowerCase() });
    if (exists) return res.status(409).json({ message: "Email already registered" });
    const user = await User.create({ name, email, password: await bcrypt.hash(password, 12), role: normalizedRole });
    res.status(201).json({ token: makeToken(user), user: safeUser(user) });
  } catch (e) { next(e); }
});
router.post("/login", async (req, res, next) => {
  try {
    const user = await User.findOne({ email: req.body.email?.toLowerCase() }).select("+password");
    if (!user || !(await bcrypt.compare(req.body.password || "", user.password)))
      return res.status(401).json({ message: "Incorrect email or password" });
    res.json({ token: makeToken(user), user: safeUser(user) });
  } catch (e) { next(e); }
});
router.get("/me", protect, (req, res) => res.json({ user: safeUser(req.user) }));
router.patch("/profile", protect, async (req, res, next) => {
  try {
    const allowed = ["phone", "location", "skills", "resumeText", "resumeLink", "headline"];
    for (const key of allowed) if (req.body[key] !== undefined) req.user.profile[key] = req.body[key];
    await req.user.save();
    res.json({ user: safeUser(req.user) });
  } catch (e) { next(e); }
});
export default router;
