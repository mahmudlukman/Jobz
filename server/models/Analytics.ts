import mongoose, { Document, Schema } from "mongoose";

export interface IAnalytics extends Document {
  employer: mongoose.Types.ObjectId;
  totalJobsPosted: number;
  totalApplicationsReceived: number;
  totalHired: number;
}

const AnalyticsSchema: Schema<IAnalytics> = new Schema(
  {
    employer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    totalJobsPosted: { type: Number, default: 0 },
    totalApplicationsReceived: { type: Number, default: 0 },
    totalHired: { type: Number, default: 0 },
  },
  {
    timestamps: true,
  },
);

const Analytics = mongoose.model<IAnalytics>("Analytics", AnalyticsSchema);

export default Analytics;
