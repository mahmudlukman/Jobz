import mongoose, { Document, Schema } from "mongoose";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import config from "../config";

export enum UserRole {
  ADMIN = "admin",
  JOBSEEKER = "jobseeker",
  EMPLOYER = "employer",
}

interface Avatar {
  public_id: string;
  url: string;
  uploadedAt?: Date;
}

export interface Resume {
  public_id: string;
  url: string;
}

export interface IUser extends Document {
  name: string;
  email: string;
  password: string;
  role: UserRole;

  avatar?: Avatar;
  resume?: Resume;

  // Employer fields
  companyName?: string;
  companyDescription?: string;
  companyLogo?: Avatar;
  companyWebsite?: string;
  companyLocation?: string;

  isActive: boolean;

  resetPasswordToken?: string;
  resetPasswordTime?: Date;

  getJwtToken(): string;
  getRefreshToken(): string;
  comparePassword(enteredPassword: string): Promise<boolean>;
}

const UserSchema: Schema<IUser> = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: true,
      select: false,
    },

    role: {
      type: String,
      enum: Object.values(UserRole),
      required: true,
    },

    avatar: {
      public_id: String,
      url: String,
    },

    resume: {
      public_id: String,
      url: String,
    },
    // Employer fields
    companyName: { type: String },
    companyDescription: { type: String },
    companyLogo: {
      public_id: String,
      url: String,
    },
    companyWebsite: { type: String },
    companyLocation: { type: String },

    isActive: {
      type: Boolean,
      default: true,
    },

    resetPasswordToken: { type: String },
    resetPasswordTime: { type: Date },
  },
  {
    timestamps: true,
  }
);

// Index for performance
UserSchema.index({ email: 1 });

// Hash password before save
UserSchema.pre<IUser>("save", async function (next) {
  if (!this.isModified("password")) return next();

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Generate Access Token
UserSchema.methods.getJwtToken = function (): string {
  return jwt.sign({ id: this._id }, config.JWT_SECRET_KEY as string, {
    expiresIn: config.JWT_EXPIRES || "15m",
  });
};

// Generate Refresh Token
UserSchema.methods.getRefreshToken = function (): string {
  return jwt.sign({ id: this._id }, config.REFRESH_TOKEN_SECRET as string, {
    expiresIn: config.REFRESH_TOKEN_EXPIRES || "7d",
  });
};

// Compare Password
UserSchema.methods.comparePassword = async function (
  enteredPassword: string
): Promise<boolean> {
  return await bcrypt.compare(enteredPassword, this.password);
};

const User = mongoose.model<IUser>("User", UserSchema);

export default User;