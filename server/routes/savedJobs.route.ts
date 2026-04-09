import express from "express";
import {
  getMySavedJobs,
  saveJob,
  unsaveJob,
} from "../controllers/savedJob.controller";
import { authorizeRoles, isAuthenticated } from "../middlewares/auth";
import { UserRole } from "../models/User";

const savedJobsRouter = express.Router();

savedJobsRouter.post(
  "/save-job",
  isAuthenticated,
  authorizeRoles(UserRole.JOBSEEKER),
  saveJob,
);

savedJobsRouter.post(
  "/unsave-job",
  isAuthenticated,
  authorizeRoles(UserRole.JOBSEEKER),
  unsaveJob,
);

savedJobsRouter.get(
  "/my-saved-jobs",
  isAuthenticated,
  authorizeRoles(UserRole.JOBSEEKER),
  getMySavedJobs,
);

export default savedJobsRouter;
