import express from "express";
import {
  createResume,
  deleteResume,
  getResumeById,
  getUserResumes,
  updateResume,
  updateResumeProfileImage,
} from "../controllers/resume.controller";
import { authorizeRoles, isAuthenticated } from "../middlewares/auth";
import { UserRole } from "../models/User";
const resumeRouter = express.Router();

resumeRouter.post(
  "/create-resume",
  isAuthenticated,
  authorizeRoles(UserRole.JOBSEEKER),
  createResume,
);
resumeRouter.put(
  "/update-resume-image/:id",
  isAuthenticated,
  authorizeRoles(UserRole.JOBSEEKER),
  updateResumeProfileImage,
);
resumeRouter.get("/resumes", isAuthenticated, getUserResumes);
resumeRouter.get("/resume/:id", isAuthenticated, getResumeById);
resumeRouter.put(
  "/update-resume/:id",
  isAuthenticated,
  authorizeRoles(UserRole.JOBSEEKER),
  updateResume,
);
resumeRouter.delete(
  "/delete-resume/:id",
  isAuthenticated,
  authorizeRoles(UserRole.JOBSEEKER),
  deleteResume,
);

export default resumeRouter;
