import { useState, useEffect } from "react";
import {
  AlertCircle,
  MapPin,
  // DollarSign,
  Briefcase,
  Users,
  Eye,
  Send,
} from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import DashboardLayout from "../../components/Layout/DashboardLayout";
import InputField from "../../components/Input/InputField";
import SelectField from "../../components/Input/SelectField";
import TextareaField from "../../components/Input/TextareaField";
import JobPostingPreview from "../../components/Cards/JobPostingPreview";
import { CATEGORIES, JOB_TYPES } from "../../utils/data";
import {
  useCreateJobMutation,
  useUpdateJobMutation,
  useGetJobByIdQuery,
} from "../../redux/features/job/jobApi";
import type { ServerError } from "../../@types";

interface FormData {
  jobTitle: string;
  location: string;
  category: string;
  jobType: string;
  description: string;
  requirements: string;
  salaryMin: string;
  salaryMax: string;
}

interface FormErrors {
  jobTitle?: string;
  category?: string;
  jobType?: string;
  description?: string;
  requirements?: string;
  salary?: string;
}

const emptyForm: FormData = {
  jobTitle: "",
  location: "",
  category: "",
  jobType: "",
  description: "",
  requirements: "",
  salaryMin: "",
  salaryMax: "",
};

const validateForm = (data: FormData): FormErrors => {
  const errors: FormErrors = {};

  if (!data.jobTitle) errors.jobTitle = "Job title is required";
  if (!data.category) errors.category = "Please select a category";
  if (!data.jobType) errors.jobType = "Please select a job type";
  if (!data.description)
    errors.description = "Job description is required";
  if (!data.requirements)
    errors.requirements = "Job requirements are required";

  if (!data.salaryMin || !data.salaryMax) {
    errors.salary = "Both minimum and maximum salary are required";
  } else if (parseInt(data.salaryMin) >= parseInt(data.salaryMax)) {
    errors.salary = "Maximum salary must be greater than minimum salary";
  }

  return errors;
};

const JobPostingForm = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const jobId = location.state?.jobId as string | undefined;

  const [formData, setFormData] = useState<FormData>(emptyForm);
  const [errors, setErrors] = useState<FormErrors>({});
  const [isPreview, setIsPreview] = useState(false);

  const [createJob, { isLoading: isCreating }] = useCreateJobMutation();
  const [updateJob, { isLoading: isUpdating }] = useUpdateJobMutation();
  const isSubmitting = isCreating || isUpdating;

  // Fetch existing job data if editing
  const { data: jobData } = useGetJobByIdQuery({ id: jobId }, { skip: !jobId });
  console.log(jobData)

  // Populate form when editing
  useEffect(() => {
    if (jobData) {
      setFormData({
        jobTitle: jobData.title ?? "",
        location: jobData.location ?? "",
        category: jobData.category ?? "",
        jobType: jobData.type ?? "",
        description: jobData.description ?? "",
        requirements: jobData.requirements ?? "",
        salaryMin: String(jobData.salaryMin ?? ""),
        salaryMax: String(jobData.salaryMax ?? ""),
      });
    }
  }, [jobData]);

  const handleInputChange = (field: keyof FormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  const isFormValid = () => Object.keys(validateForm(formData)).length === 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const validationErrors = validateForm(formData);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const jobPayload = {
      title: formData.jobTitle,
      description: formData.description,
      requirements: formData.requirements,
      location: formData.location,
      category: formData.category,
      type: formData.jobType,
      salaryMin: formData.salaryMin,
      salaryMax: formData.salaryMax,
    };

    try {
      if (jobId) {
        await updateJob({ id: jobId, data: jobPayload }).unwrap();
        toast.success("Job updated successfully!");
      } else {
        await createJob({ data: jobPayload }).unwrap();
        toast.success("Job posted successfully!");
      }
      navigate("/employer-dashboard");
    } catch (err: unknown) {
      const serverError = err as ServerError;
      const errorMessage =
        serverError.data?.message || serverError.message || "Activation failed";
      toast.error(errorMessage);
    }
  };

  if (isPreview) {
    return (
      <DashboardLayout activeMenu="post-job">
        <JobPostingPreview formData={formData} setIsPreview={setIsPreview} />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout activeMenu="post-job">
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-purple-50/20 py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white shadow-xl rounded-2xl p-6">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent">
                  {jobId ? "Update Job" : "Post a New Job"}
                </h2>
                <p className="text-sm text-gray-600 mt-1">
                  Fill out the form below to{" "}
                  {jobId ? "update your" : "create your"} job posting
                </p>
              </div>
              <button
                onClick={() => setIsPreview(true)}
                disabled={!isFormValid()}
                className="group flex items-center space-x-2 px-6 py-3 text-sm font-medium text-gray-600 hover:text-white bg-white/50 hover:bg-gradient-to-r hover:from-blue-500 hover:to-blue-600 border border-gray-200 hover:border-transparent rounded-xl transition-all duration-300 shadow-lg shadow-gray-100 hover:shadow-xl transform hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-white/50 disabled:hover:text-gray-600 disabled:hover:border-gray-200"
              >
                <Eye className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
                <span>Preview</span>
              </button>
            </div>

            <div className="space-y-6">
              <InputField
                label="Job Title"
                id="jobTitle"
                placeholder="e.g., Senior Frontend Developer"
                value={formData.jobTitle}
                onChange={(e: { target: { value: string } }) =>
                  handleInputChange("jobTitle", e.target.value)
                }
                error={errors.jobTitle}
                required
                icon={Briefcase}
              />

              <InputField
                label="Location"
                id="location"
                placeholder="e.g., New York, NY"
                value={formData.location}
                onChange={(e: { target: { value: string } }) =>
                  handleInputChange("location", e.target.value)
                }
                icon={MapPin}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <SelectField
                  label="Category"
                  id="category"
                  value={formData.category}
                  onChange={(e: { target: { value: string } }) =>
                    handleInputChange("category", e.target.value)
                  }
                  options={CATEGORIES}
                  placeholder="Select a category"
                  error={errors.category}
                  required
                  icon={Users}
                />
                <SelectField
                  label="Job Type"
                  id="jobType"
                  value={formData.jobType}
                  onChange={(e: { target: { value: string } }) =>
                    handleInputChange("jobType", e.target.value)
                  }
                  options={JOB_TYPES}
                  placeholder="Select job type"
                  error={errors.jobType}
                  required
                  icon={Briefcase}
                />
              </div>

              <TextareaField
                label="Job Description"
                id="description"
                placeholder="Describe the role and responsibilities..."
                value={formData.description}
                onChange={(e: { target: { value: string } }) =>
                  handleInputChange("description", e.target.value)
                }
                error={errors.description}
                helperText="Include key responsibilities, day-to-day tasks, and what makes this role exciting"
                required
              />

              <TextareaField
                label="Requirements"
                id="requirements"
                placeholder="List key qualifications and skills..."
                value={formData.requirements}
                onChange={(e: { target: { value: string } }) =>
                  handleInputChange("requirements", e.target.value)
                }
                error={errors.requirements}
                helperText="Include required skills, experience level, education, and any preferred qualifications"
                required
              />

              {/* Salary Range */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  Salary Range <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none z-10">
                      <div className="h-5 w-5 text-gray-400">₦</div>
                    </div>
                    <input
                      type="number"
                      placeholder="Min"
                      value={formData.salaryMin}
                      onChange={(e) =>
                        handleInputChange("salaryMin", e.target.value)
                      }
                      className="w-full pl-10 pr-3 py-2.5 border border-gray-300 rounded-lg text-base focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-20 focus:border-blue-500 transition-colors duration-200"
                    />
                  </div>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none z-10">
                      <div className="h-5 w-5 text-gray-400">₦</div>
                      {/* <DollarSign className="h-5 w-5 text-gray-400" /> */}
                    </div>
                    <input
                      type="number"
                      placeholder="Max"
                      value={formData.salaryMax}
                      onChange={(e) =>
                        handleInputChange("salaryMax", e.target.value)
                      }
                      className="w-full pl-10 pr-3 py-2.5 border border-gray-300 rounded-lg text-base focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-20 focus:border-blue-500 transition-colors duration-200"
                    />
                  </div>
                </div>
                {errors.salary && (
                  <div className="flex items-center space-x-1 text-sm text-red-600">
                    <AlertCircle className="h-4 w-4" />
                    <span>{errors.salary}</span>
                  </div>
                )}
              </div>

              <div className="pt-2">
                <button
                  onClick={handleSubmit}
                  disabled={isSubmitting || !isFormValid()}
                  className="w-full flex items-center justify-center px-4 py-3 border border-transparent text-base font-medium rounded-lg text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-offset-2 focus:ring-blue-500 disabled:bg-gray-400 disabled:cursor-not-allowed outline-none transition-colors duration-200"
                >
                  {isSubmitting ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2" />
                      {jobId ? "Updating Job..." : "Publishing Job..."}
                    </>
                  ) : (
                    <>
                      <Send className="h-5 w-5 mr-2" />
                      {jobId ? "Update Job" : "Publish Job"}
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default JobPostingForm;
