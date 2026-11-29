import mongoose from "mongoose";
const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, select: false },
  role: { type: String, enum: ["candidate", "recruiter", "admin"], default: "candidate" },
  profile: {
    phone: String, location: String, skills: [String],
    resumeText: String, resumeLink: String, headline: String
  }
}, { timestamps: true });
export default mongoose.model("User", userSchema);
