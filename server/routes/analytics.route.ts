import express from "express";
import { getEmployerAnalytics } from "../controllers/analytics.controller";
import { authorizeRoles, isAuthenticated } from "../middlewares/auth";
import { UserRole } from "../models/User";

const analyticsRouter = express.Router();

analyticsRouter.post(
  "/employer-analytics",
  isAuthenticated,
  authorizeRoles(UserRole.EMPLOYER),
  getEmployerAnalytics,
);

export default analyticsRouter;
