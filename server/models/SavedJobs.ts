import mongoose, { Document, Schema } from "mongoose";

export interface ISavedJob extends Document {
  jobseeker: mongoose.Types.ObjectId;
  job: mongoose.Types.ObjectId;
}

const SavedJobSchema: Schema<ISavedJob> = new Schema(
  {
    jobseeker: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    job: {
      type: Schema.Types.ObjectId,
      ref: "Job",
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

const SavedJob = mongoose.model<ISavedJob>("SavedJob", SavedJobSchema);

export default SavedJob;
