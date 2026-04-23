export interface RootState {
  auth: {
    user: User | null;
  };
}

export interface BusinessLogo {
  public_id: string;
  url: string;
  _id: string;
}

export interface Avatar {
  public_id: string;
  url: string;
  _id: string;
}

export interface Resume {
  public_id: string;
  url: string;
  _id: string;
}

export interface User {
  _id: string;
  name: string;
  email: string;
  avatar?: Avatar;
  resume?: Resume;
  companyName?: string;
  companyDescription?: string;
  companyLogo?: Avatar;
  companyWebsite?: string;
  companyLocation?: string;
  role: string;
  isActive?: boolean;
}

export interface ServerError {
  status?: number;
  data?: {
    message?: string;
  };
  message?: string;
}

export interface Job {
  _id: string;
  title: string;
  description: string;
  requirements: string[];
  company: {
    companyLogo?: BusinessLogo;
    companyName: string;
  };
  location: string;
  category: string;
  type: "Remote" | "Full-Time" | "Part-Time" | "Internship" | "Contract";
  salaryMin: number;
  salaryMax: number;
  isClosed: boolean;
  isSaved?: boolean;
  createdAt?: string;
  applicationStatus?: string;
  applicationCount?: number;
}

// Partial job shape returned when populated inside an application response
export interface PopulatedJob {
  _id: string;
  title: string;
  location: string;
  category: string;
  type: string;
}

export interface ApplicationResume {
  resumeId?: string;
  pdf?: {
    public_id: string;
    url: string;
  };
}

export type ApplicationStatus =
  | "Applied"
  | "In Review"
  | "Rejected"
  | "Accepted";

export interface Application {
  _id: string;
  job: PopulatedJob;
  applicant: User;
  resume?: ApplicationResume;
  status: ApplicationStatus;
  createdAt: string;
  updatedAt?: string;
}

export interface GroupedApplications {
  job: PopulatedJob;
  applications: Application[];
}

export interface SavedJob {
  _id: string;
  job: Job;
  jobseeker: string;
}
