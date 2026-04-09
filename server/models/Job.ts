import mongoose, { Document, Schema } from "mongoose";

export interface IJob extends Document {
  title: string;
  description: string;
  requirements: string[];
  location: string;
  category: string;
  type: "Remote" | "Full-Time" | "Part-Time" | "Internship" | "Contract";
  company: mongoose.Types.ObjectId;
  salaryMin: number;
  salaryMax: number;
  isClosed: boolean;
}

const JobSchema: Schema<IJob> = new Schema(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    requirements: [{ type: String, required: true }],
    location: { type: String },
    category: { type: String },
    type: {
      type: String,
      enum: ["Remote", "Full-Time", "Part-Time", "Internship", "Contract"],
      required: true,
    },
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    }, // Employer

    salaryMin: { type: Number },
    salaryMax: { type: Number },
    isClosed: { type: Boolean, default: false },
  },
  {
    timestamps: true,
  },
);

const Job = mongoose.model<IJob>("Job", JobSchema);

export default Job;
