import express from "express";
import {
  deleteUser,
  getAllUsers,
  getUserById,
  getMe,
  updatePassword,
  updateUserProfile,
  deleteResume,
} from "../controllers/user.controller";
import { authorizeRoles, isAuthenticated } from "../middlewares/auth";
import { UserRole } from "../models/User";

const userRouter = express.Router();

userRouter.get("/me", isAuthenticated, getMe);
userRouter.put("/update-user-password", isAuthenticated, updatePassword);
userRouter.get("/get-user/:id", getUserById);
userRouter.get(
  "/get-users",
  isAuthenticated,
  authorizeRoles(UserRole.ADMIN),
  getAllUsers,
);
userRouter.put("/update-user-profile", isAuthenticated, updateUserProfile);

userRouter.delete(
  "/delete-user/:id",
  isAuthenticated,
  authorizeRoles(UserRole.ADMIN),
  deleteUser,
);

userRouter.delete(
  "/delete-resume/:id",
  isAuthenticated,
  authorizeRoles(UserRole.JOBSEEKER),
  deleteResume,
);

export default userRouter;
