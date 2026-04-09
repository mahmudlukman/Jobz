import { NextFunction, Request, Response } from "express";
import { catchAsyncError } from "../middlewares/catchAsyncErrors";
import User, { IUser, UserRole } from "../models/User";
import ErrorHandler from "../utils/errorHandler";
import cloudinary from "cloudinary";
import { FilterQuery } from "mongoose";

// @desc       get logged in user
// @route      PUT /api/v1/me
// @access     Private
export const getMe = catchAsyncError(
  async (req: Request, res: Response, next: NextFunction) => {
    const user = await User.findById(req.user?._id);
    if (!user) {
      return next(new ErrorHandler("User doesn't exists", 400));
    }

    res.status(200).json({
      success: true,
      user,
    });
  },
);

// @desc       update user profile
// @route      PUT /api/v1/update-user
// @access     Private
interface IUpdateUser {
  name?: string;
  avatar?: string;
  resume?: string;
  companyName?: string;
  companyDescription?: string;
  companyLogo?: string;
  companyWebsite?: string;
  companyLocation?: string;
}

export const updateUserProfile = catchAsyncError(
  async (req: Request, res: Response, next: NextFunction) => {
    const {
      name,
      avatar,
      resume,
      companyName,
      companyDescription,
      companyLogo,
      companyWebsite,
      companyLocation,
    } = req.body as IUpdateUser;

    const user = await User.findById(req.user?._id);

    if (!user) {
      return next(new ErrorHandler("User not found", 404));
    }

    const updates: Partial<IUser> = {};

    if (name) updates.name = name;

    if (user.role === UserRole.JOBSEEKER) {
      // Avatar
      if (avatar) {
        if (user.avatar?.public_id) {
          await cloudinary.v2.uploader.destroy(user.avatar.public_id);
        }

        const uploadedAvatar = await cloudinary.v2.uploader.upload(avatar, {
          folder: "avatars",
          width: 150,
          crop: "scale",
        });

        updates.avatar = {
          public_id: uploadedAvatar.public_id,
          url: uploadedAvatar.secure_url,
        };
      }

      if (resume) {
        if (user.resume?.public_id) {
          await cloudinary.v2.uploader.destroy(user.resume.public_id);
        }

        const uploadedResume = await cloudinary.v2.uploader.upload(resume, {
          folder: "resumes",
          resource_type: "raw",
        });

        updates.resume = {
          public_id: uploadedResume.public_id,
          url: uploadedResume.secure_url,
        };
      }
    }

    if (user.role === UserRole.EMPLOYER) {
      if (companyName) updates.companyName = companyName;
      if (companyDescription) updates.companyDescription = companyDescription;
      if (companyWebsite) updates.companyWebsite = companyWebsite;
      if (companyLocation) updates.companyLocation = companyLocation;

      if (companyLogo) {
        if (user.companyLogo?.public_id) {
          await cloudinary.v2.uploader.destroy(user.companyLogo.public_id);
        }

        const uploadedLogo = await cloudinary.v2.uploader.upload(companyLogo, {
          folder: "company_logos",
        });

        updates.companyLogo = {
          public_id: uploadedLogo.public_id,
          url: uploadedLogo.secure_url,
        };
      }
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.user?._id,
      { $set: updates },
      { new: true, runValidators: true },
    );

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user: updatedUser,
    });
  },
);
// @desc       update user password
// @route      PUT /api/v1/update-password
// @access     Private
interface IUpdatePassword {
  oldPassword?: string;
  newPassword?: string;
}

export const updatePassword = catchAsyncError(
  async (req: Request, res: Response, next: NextFunction) => {
    const { oldPassword, newPassword } = req.body as IUpdatePassword;

    if (!oldPassword || !newPassword) {
      return next(new ErrorHandler("Please enter old and new password", 400));
    }

    const user = await User.findById(req.user?._id).select("+password");

    if (user?.password === undefined) {
      return next(new ErrorHandler("Invalid user", 400));
    }

    // Verify the old password is correct
    const isOldPasswordValid = await user.comparePassword(oldPassword);
    if (!isOldPasswordValid) {
      return next(new ErrorHandler("Old password is incorrect", 400));
    }

    // Check if new password is different from current password
    const isSamePassword = await user.comparePassword(newPassword);
    if (isSamePassword) {
      return next(
        new ErrorHandler(
          "New password must be different from the previous one!",
          400,
        ),
      );
    }

    if (newPassword.trim().length < 6 || newPassword.trim().length > 20) {
      return next(
        new ErrorHandler(
          "Password must be at least 6 characters and no more than 20 characters!",
          400,
        ),
      );
    }

    user.password = newPassword.trim();
    await user.save();

    res.status(200).json({
      success: true,
      message: "Password updated successfully!",
    });
  },
);

// @desc       get user by Id
// @route      PUT /api/v1/user/:id
// @access     Private (Admin)
export const getUserById = catchAsyncError(
  async (req: Request, res: Response, next: NextFunction) => {
    const user = await User.findById(req.params.id);
    res.status(201).json({
      success: true,
      user,
    });
  },
);

// @desc       get all users
// @route      PUT /api/v1/users
// @access     Private (Admin)
export const getAllUsers = catchAsyncError(
  async (req: Request, res: Response, next: NextFunction) => {
    // Parse and validate query parameters
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const pageSize = Math.min(
      50,
      Math.max(1, parseInt(req.query.pageSize as string) || 10),
    );
    const search = req.query.search as string;
    const role = req.query.role as string;
    const isActiveParam = req.query.isActive as string;
    const sortBy = (req.query.sortBy as string) || "createdAt";
    const sortOrder = (req.query.sortOrder as "asc" | "desc") || "desc";

    const skipAmount = (page - 1) * pageSize;

    // Build dynamic query
    const query: FilterQuery<typeof User> = {};

    // Add search functionality
    if (search && search.trim()) {
      query.$or = [
        { name: { $regex: search.trim(), $options: "i" } },
        { email: { $regex: search.trim(), $options: "i" } },
      ];
    }

    // Filter by role
    if (role && role !== "all") {
      query.role = role;
    }

    // Filter by active status
    if (isActiveParam && isActiveParam !== "all") {
      query.isActive = isActiveParam === "true";
    }

    // Build sort options
    const sortOptions: any = {};
    sortOptions[sortBy] = sortOrder === "desc" ? -1 : 1;

    // Execute queries in parallel for better performance
    const [users, totalUsers] = await Promise.all([
      User.find(query)
        .select("-password -refreshToken")
        .skip(skipAmount)
        .limit(pageSize)
        .sort(sortOptions)
        .lean(),
      User.countDocuments(query),
    ]);

    // Calculate pagination metadata
    const totalPages = Math.ceil(totalUsers / pageSize);
    const hasNextPage = page < totalPages;
    const hasPrevPage = page > 1;

    // Handle edge case where page exceeds total pages
    if (page > totalPages && totalPages > 0) {
      return res.status(400).json({
        success: false,
        message: `Page ${page} exceeds total pages (${totalPages})`,
      });
    }

    res.status(200).json({
      success: true,
      users,
      pagination: {
        currentPage: page,
        pageSize,
        totalItems: totalUsers,
        totalPages,
        hasNextPage,
        hasPrevPage,
        isNext: hasNextPage,
      },
      filters: {
        search: search || null,
        role: role || null,
        isActive: isActiveParam || null,
        sortBy,
        sortOrder,
      },
    });
  },
);

// @desc       delete resume
// @route      PUT /api/v1/delete-resume
// @access     Private (Jobseeker)
export const deleteResume = catchAsyncError(
  async (req: Request, res: Response, next: NextFunction) => {
    const user = await User.findById(req.user?._id);

    if (!user) {
      return next(new ErrorHandler("User not found", 404));
    }

    if (!user.resume || !user.resume.public_id) {
      return next(new ErrorHandler("No resume found to delete", 400));
    }

    await cloudinary.v2.uploader.destroy(user.resume.public_id, {
      resource_type: "raw", // IMPORTANT for PDFs/docs
    });

    // Remove resume from DB
    user.resume = undefined;

    await user.save();

    res.status(200).json({
      success: true,
      message: "Resume deleted successfully",
    });
  }
);

// @desc       delete user
// @route      PUT /api/v1/delete-user
// @access     Private (Admin)
export const deleteUser = catchAsyncError(
  async (req: Request, res: Response, next: NextFunction) => {
    const user = await User.findById(req.params.id);

    if (!user) {
      return next(new ErrorHandler("User not found", 404));
    }

    // Authorization (admin or owner)
    if (
      req.user?.role !== "admin" &&
      req.user?._id.toString() !== req.params.id
    ) {
      return next(new ErrorHandler("Not authorized", 403));
    }

    // Delete Cloudinary assets
    if (user.avatar?.public_id) {
      await cloudinary.v2.uploader.destroy(user.avatar.public_id);
    }

    if (user.resume?.public_id) {
      await cloudinary.v2.uploader.destroy(user.resume.public_id);
    }

    if (user.companyLogo?.public_id) {
      await cloudinary.v2.uploader.destroy(user.companyLogo.public_id);
    }

    await user.deleteOne();

    res.status(200).json({
      success: true,
      message: "User deleted successfully!",
    });
  }
);
