import { NextFunction, Request, Response } from "express";
import { catchAsyncError } from "../middlewares/catchAsyncErrors";
import ErrorHandler from "../utils/errorHandler";
import Job, { IJob } from "../models/Job";
import Application from "../models/Application";
import Resume from "../models/Resume";
import cloudinary from "cloudinary";

// @desc       Apply to a job (Job seeker only)
// @route      POST /api/v1/jobs/:jobId/apply
// @access     Private(Job seeker only)
export const applyToJob = catchAsyncError(
  async (req: Request, res: Response, next: NextFunction) => {
    if (req.user?.role !== "jobseeker") {
      return next(new ErrorHandler("Only job seekers can apply", 403));
    }

    const { resumeId, pdf } = req.body;

    // Must provide exactly one option
    if (!resumeId && !pdf) {
      return next(
        new ErrorHandler("Provide either a resume ID or upload a PDF", 400),
      );
    }

    if (resumeId && pdf) {
      return next(
        new ErrorHandler("Provide either a resume ID or a PDF, not both", 400),
      );
    }

    // Verify the job exists
    const job = await Job.findById(req.params.jobId);
    if (!job) {
      return next(new ErrorHandler("Job not found", 404));
    }

    // Prevent duplicate application
    const existing = await Application.findOne({
      job: req.params.jobId,
      applicant: req.user._id,
    });

    if (existing) {
      return next(new ErrorHandler("You have already applied to this job", 400));
    }

    let resumeData: { resumeId?: string; pdf?: { public_id: string; url: string } } = {};

    /* =========================
       OPTION 1: Resume Builder
    ========================= */
    if (resumeId) {
      const resume = await Resume.findOne({
        _id: resumeId,
        userId: req.user._id, // Ensure the resume belongs to this user
      });

      if (!resume) {
        return next(
          new ErrorHandler("Resume not found or does not belong to you", 404),
        );
      }

      resumeData.resumeId = resumeId;
    }

    /* =========================
       OPTION 2: PDF Upload
    ========================= */
    if (pdf) {
      try {
        const uploaded = await cloudinary.v2.uploader.upload(pdf, {
          folder: "job_applications",
          resource_type: "raw", // Required for PDF files
        });

        resumeData.pdf = {
          public_id: uploaded.public_id,
          url: uploaded.secure_url,
        };
      } catch (error: any) {
        return next(
          new ErrorHandler(`PDF upload failed: ${error.message}`, 400),
        );
      }
    }

    const application = await Application.create({
      job: req.params.jobId,
      applicant: req.user._id,
      resume: resumeData,
    });

    res.status(201).json({
      success: true,
      message: "Application submitted successfully",
      application,
    });
  },
);

// @desc       Get current user's applications
// @route      GET /api/v1/get-my-applications
// @access     Private(Job seeker only)
export const getMyApplications = catchAsyncError(
  async (req: Request, res: Response, next: NextFunction) => {
    if (req.user?.role !== "jobseeker") {
      return next(new ErrorHandler("Only job seekers can view their applications", 403));
    }

    const applications = await Application.find({ applicant: req.user?._id })
      .populate("job", "title company location type")
      // Populate the resume builder data if the applicant used one
      .populate("resume.resumeId", "title profileInfo.fullName profileInfo.designation thumbnailLink")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: applications.length,
      applications,
    });
  },
);

// @desc       Get applicants for a specific job
// @route      GET /api/v1/applicants-for-job/:jobId
// @access     Private(Employer only)
export const getApplicantsForJob = catchAsyncError(
  async (req: Request, res: Response, next: NextFunction) => {
    const job = await Job.findById(req.params.jobId);

    if (!job) {
      return next(new ErrorHandler("Job not found", 404));
    }

    if (job.company.toString() !== req.user?._id.toString()) {
      return next(new ErrorHandler("Not authorized to view applicants for this job", 403));
    }

    const applications = await Application.find({ job: req.params.jobId })
      .populate("job", "title location category type")
      .populate("applicant", "name email avatar")
      // Populate resume builder data — the PDF url is already inline on the document
      .populate("resume.resumeId", "title profileInfo contactInfo thumbnailLink")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: applications.length,
      applications,
    });
  },
);

// @desc       Get application by ID
// @route      GET /api/v1/get-application/:id
// @access     Private(Job seeker or Employer)
export const getApplicationById = catchAsyncError(
  async (req: Request, res: Response, next: NextFunction) => {
    const application = await Application.findById(req.params.id)
      .populate({
        path: "job",
        select: "title company location type",
      })
      .populate("applicant", "name email avatar")
      // Populate the full resume if it was built with the resume builder
      .populate("resume.resumeId");

    if (!application) {
      return next(new ErrorHandler("Application not found", 404));
    }

    const job = application.job as any;
    const applicant = application.applicant as any;

    const isApplicant = applicant._id.toString() === req.user?._id.toString();
    const isJobOwner = job.company.toString() === req.user?._id.toString();

    if (!isApplicant && !isJobOwner) {
      return next(
        new ErrorHandler("Not authorized to view this application", 403),
      );
    }

    res.status(200).json({
      success: true,
      application,
    });
  },
);

// @desc       Update application status by ID
// @route      PUT /api/v1/update-application-status/:id
// @access     Private(Employer only)
export const updateApplicationStatus = catchAsyncError(
  async (req: Request, res: Response, next: NextFunction) => {
    const { status } = req.body;

    if (!status) {
      return next(new ErrorHandler("Status is required", 400));
    }

    const allowedStatuses = ["Applied", "In Review", "Rejected", "Accepted"];
    if (!allowedStatuses.includes(status)) {
      return next(
        new ErrorHandler(
          `Invalid status. Allowed values: ${allowedStatuses.join(", ")}`,
          400,
        ),
      );
    }

    const app = await Application.findById(req.params.id).populate<{
      job: IJob;
    }>("job");

    if (!app) {
      return next(new ErrorHandler("Application not found", 404));
    }

    // Only the employer who owns the job can update the status
    if (app.job.company.toString() !== req.user?._id.toString()) {
      return next(
        new ErrorHandler("Not authorized to update this application", 403),
      );
    }

    app.status = status;
    await app.save();

    res.status(200).json({
      success: true,
      message: `Application status updated to "${app.status}"`,
      status: app.status,
    });
  },
);