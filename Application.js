import mongoose from "mongoose";
const applicationSchema = new mongoose.Schema({
  candidate: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  job: { type: mongoose.Schema.Types.ObjectId, ref: "Job", required: true },
  resumeText: String,
  resumeLink: String,
  coverLetter: String,
  status: { type: String, enum: ["applied", "shortlisted", "rejected", "hired"], default: "applied" }
}, { timestamps: true });
applicationSchema.index({ candidate: 1, job: 1 }, { unique: true });
export default mongoose.model("Application", applicationSchema);
