import { NextFunction, Request, Response } from "express";
import { catchAsyncError } from "../middlewares/catchAsyncErrors";
import ErrorHandler from "../utils/errorHandler";
import SavedJob from "../models/SavedJobs";
import Job from "../models/Job";
import { FilterQuery } from "mongoose";
import Application from "../models/Application";

// @desc       Create a new job (Employer only)
// @route      POST /api/v1/create-job
// @access     Private(Employer only)
export const createJob = catchAsyncError(
  async (req: Request, res: Response, next: NextFunction) => {
    if (req.user?.role !== "employer") {
      return next(new ErrorHandler("Only employers can post jobs", 403));
    }

    const job = await Job.create({ ...req.body, company: req.user._id });
    res
      .status(201)
      .json({ success: true, message: "Job created successfully", job });
  },
);

// @desc       Get all jobs
// @route      GET /api/v1/jobs
// @access     Public
export const getJobs = catchAsyncError(
  async (req: Request, res: Response, next: NextFunction) => {
    const { keyword, location, category, type, minSalary, maxSalary, userId } =
      req.query as Record<string, string | undefined>;

    const query: FilterQuery<typeof Job> = {
      isClosed: false,
      ...(keyword && { title: { $regex: keyword, $options: "i" } }),
      ...(location && { location: { $regex: location, $options: "i" } }),
      ...(category && { category }),
      ...(type && { type }),
    };

    if (minSalary || maxSalary) {
      query.$and = [
        ...(minSalary ? [{ salaryMax: { $gte: Number(minSalary) } }] : []),
        ...(maxSalary ? [{ salaryMin: { $lte: Number(maxSalary) } }] : []),
      ];
    }

    const jobs = await Job.find(query).populate(
      "company",
      "name companyName companyLogo",
    );

    let savedJobIds: string[] = [];
    let appliedJobStatusMap: Record<string, string> = {};

    if (userId) {
      const [savedJobs, applications] = await Promise.all([
        SavedJob.find({ jobseeker: userId }).select("job"),
        Application.find({ applicant: userId }).select("job status"),
      ]);

      savedJobIds = savedJobs.map((s) => String(s.job));

      appliedJobStatusMap = Object.fromEntries(
        applications.map((app) => [String(app.job), app.status as string]),
      );
    }

    const jobsWithExtras = jobs.map((job) => {
      const jobIdStr = String(job._id);
      return {
        ...job.toObject(),
        isSaved: savedJobIds.includes(jobIdStr),
        applicationStatus: appliedJobStatusMap[jobIdStr] ?? null,
      };
    });

    res.status(200).json({ success: true, jobsWithExtras });
  },
);

// @desc       Get jobs for logged in user
// @route      GET /api/v1/get-jobs
// @access     Private (Employer can see posted jobs)
export const getJobsEmployer = catchAsyncError(
  async (req: Request, res: Response, next: NextFunction) => {
    const userId = req.user?._id;
    // Get all jobs posted by employer
    const jobs = await Job.find({ company: userId })
      .populate("company", "name companyName companyLogo")
      .lean(); // .lean() makes jobs plain JS objects so we can add new fields

    // Count applications for each job
    const jobsWithApplicationCounts = await Promise.all(
      jobs.map(async (job) => {
        const applicationCount = await Application.countDocuments({
          job: job._id,
        });
        return {
          ...job,
          applicationCount,
        };
      }),
    );

    res.json({ success: true, jobsWithApplicationCounts });
  },
);

// @desc       Get job by ID
// @route      GET /api/v1/get-job/:id
// @access     Public
export const getJobById = catchAsyncError(
  async (req: Request, res: Response, next: NextFunction) => {
    const { userId } = req.query;

    const job = await Job.findById(req.params.id).populate(
      "company",
      "name companyName companyLogo",
    );

    if (!job) {
      return next(new ErrorHandler("Job not found", 404));
    }

    let applicationStatus = null;

    if (userId) {
      const application = await Application.findOne({
        job: job._id,
        applicant: userId,
      }).select("status");

      if (application) {
        applicationStatus = application.status;
      }
    }

    res
      .status(200)
      .json({ success: true, ...job.toObject(), applicationStatus });
  },
);

// @desc       Update job by ID
// @route      PUT /api/v1/update-job/:id
// @access     Private (Employer can update their own jobs)
export const updateJob = catchAsyncError(
  async (req: Request, res: Response, next: NextFunction) => {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return next(new ErrorHandler("Job not found", 404));
    }

    if (job.company.toString() !== req.user?._id.toString()) {
      return next(new ErrorHandler("Not authorized to update this job", 403));
    }

    Object.assign(job, req.body);
    const updated = await job.save();
    res
      .status(200)
      .json({ success: true, message: "Job updated successfully", updated });
  },
);

// @desc       Delete job by ID
// @route      DELETE /api/v1/delete-job/:id
// @access     Private (Employer can delete their own jobs)
export const deleteJob = catchAsyncError(
  async (req: Request, res: Response, next: NextFunction) => {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: "Job not found" });

    if (job.company.toString() !== req.user?._id.toString()) {
      return next(new ErrorHandler("Not authorized to delete this job", 403));
    }

    await job.deleteOne();
    res
      .status(200)
      .json({ success: true, message: "Job deleted successfully" });
  },
);

// @desc       Toggle close job by ID
// @route      PUT /api/v1/toggle-close-job/:id
// @access     Private (Employer can toggle the close status of their own jobs)
export const toggleCloseJob = catchAsyncError(
  async (req: Request, res: Response, next: NextFunction) => {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: "Job not found" });

    if (job.company.toString() !== req.user?._id.toString()) {
      return next(new ErrorHandler("Not authorized to delete this job", 403));
    }

    job.isClosed = !job.isClosed;
    await job.save();

    res.status(200).json({ success: true, message: "Job marked as closed" });
  },
);
