import { NextFunction, Request, Response } from "express";
import { catchAsyncError } from "../middlewares/catchAsyncErrors";
import ErrorHandler from "../utils/errorHandler";
import SavedJob from "../models/SavedJobs";

// @desc       save job
// @route      POST /api/v1/save-job
// @access     Private
export const saveJob = catchAsyncError(
  async (req: Request, res: Response, next: NextFunction) => {
    const exists = await SavedJob.findOne({
      job: req.params.jobId,
      jobseeker: req.user?._id,
    });
    if (exists) {
      return next(new ErrorHandler("Job already saved", 400));
    }

    const saved = await SavedJob.create({
      job: req.params.jobId,
      jobseeker: req.user?._id,
    });
    res.status(201).json({ success: true, saved });
  },
);

// @desc       unSave job
// @route      POST /api/v1/unsave-job
// @access     Private
export const unsaveJob = catchAsyncError(
  async (req: Request, res: Response, next: NextFunction) => {
    await SavedJob.findOneAndDelete({
      job: req.params.jobId,
      jobseeker: req.user?._id,
    });
    res.json({ success: true, message: "Job removed from saved list" });
  },
);

// @desc       Get saved jobs for current user
// @route      POST /api/v1/unsave-job
// @access     Private
export const getMySavedJobs = catchAsyncError(
  async (req: Request, res: Response, next: NextFunction) => {
    const savedJobs = await SavedJob.find({
      jobseeker: req.user?._id,
    }).populate({
      path: "job",
      populate: {
        path: "company",
        select: "name companyName companyLogo",
      },
    });
    res.json(savedJobs);
  },
);
