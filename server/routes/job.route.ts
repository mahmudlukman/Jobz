import express from "express";
import {
  createJob,
  deleteJob,
  getJobById,
  getJobs,
  getJobsEmployer,
  toggleCloseJob,
  updateJob,
} from "../controllers/job.controller";
import { authorizeRoles, isAuthenticated } from "../middlewares/auth";
import { UserRole } from "../models/User";

const jobsRouter = express.Router();

jobsRouter.post(
  "/create-job",
  isAuthenticated,
  authorizeRoles(UserRole.EMPLOYER),
  createJob,
);

jobsRouter.get("/jobs", getJobs);

jobsRouter.get("/job/:id", getJobById);

jobsRouter.get(
  "/employer-jobs",
  isAuthenticated,
  authorizeRoles(UserRole.EMPLOYER),
  getJobsEmployer,
);

jobsRouter.put(
  "/update-job/:id",
  isAuthenticated,
  authorizeRoles(UserRole.EMPLOYER),
  updateJob,
);

jobsRouter.put(
  "/toggle-close-job/:id",
  isAuthenticated,
  authorizeRoles(UserRole.EMPLOYER),
  toggleCloseJob,
);

jobsRouter.delete(
  "/delete-job/:id",
  isAuthenticated,
  authorizeRoles(UserRole.EMPLOYER),
  deleteJob,
);

export default jobsRouter;
