import express from "express";
import {
  applyToJob,
  getApplicantsForJob,
  getApplicationById,
  getMyApplications,
  updateApplicationStatus,
} from "../controllers/application.controller";
import { authorizeRoles, isAuthenticated } from "../middlewares/auth";
import { UserRole } from "../models/User";

const applicationRouter = express.Router();

applicationRouter.post(
  "/apply-to-job",
  isAuthenticated,
  authorizeRoles(UserRole.JOBSEEKER),
  applyToJob,
);

applicationRouter.get(
  "/my-applications",
  isAuthenticated,
  authorizeRoles(UserRole.JOBSEEKER),
  getMyApplications,
);

applicationRouter.get(
  "/applicants-for-job/:jobId",
  isAuthenticated,
  authorizeRoles(UserRole.EMPLOYER),
  getApplicantsForJob,
);

applicationRouter.get(
  "/get-application/:id",
  isAuthenticated,
  getApplicationById,
);

applicationRouter.put(
  "/update-application-status/:id",
  isAuthenticated,
  updateApplicationStatus,
);

export default applicationRouter;
