import mongoose, { Document, Schema } from "mongoose";
import { Resume } from "./User";

export enum Status {
  APPLIED = "Applied",
  IN_REVIEW = "In Review",
  REJECTED = "Rejected",
  ACCEPTED = "Accepted",
}

export interface IApplication extends Document {
  job: mongoose.Types.ObjectId;
  applicant: mongoose.Types.ObjectId;
  resume: {
    resumeId?: mongoose.Types.ObjectId;
    pdf?: {
      public_id: string;
      url: string;
    };
  };
  status: Status;
}

const ApplicationSchema: Schema<IApplication> = new Schema(
  {
    job: { type: mongoose.Schema.Types.ObjectId, ref: "Job", required: true },
    applicant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    resume: {
      resumeId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Resume",
      },
      pdf: {
        public_id: String,
        url: String,
      },
    },
    status: {
      type: String,
      enum: Object.values(Status),
      default: Status.APPLIED,
    },
  },
  {
    timestamps: true,
  },
);

ApplicationSchema.index({ job: 1, applicant: 1 }, { unique: true });

const Application = mongoose.model<IApplication>(
  "Application",
  ApplicationSchema,
);

export default Application;
