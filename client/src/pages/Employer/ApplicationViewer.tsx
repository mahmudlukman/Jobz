import { useState, useMemo } from "react";
import {
  Users,
  Calendar,
  MapPin,
  Briefcase,
  Download,
  Eye,
  ArrowLeft,
} from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { format, isValid } from "date-fns";
import { getInitials } from "../../utils/helper";
import { useGetApplicantsForJobQuery } from "../../redux/features/application/applicationApi";
import type { Application, GroupedApplications } from "../../@types/index";

import StatusBadge from "../../components/StatusBadge";
import DashboardLayout from "../../components/Layout/DashboardLayout";
import ApplicantProfilePreview from "../../components/Cards/ApplicantProfilePreview";

const ApplicationViewer = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const jobId = location.state?.jobId as string | undefined;

  const [selectedApplicant, setSelectedApplicant] = useState<Application | null>(null);

  const { data, isLoading, refetch } = useGetApplicantsForJobQuery(
    { jobId },
    { skip: !jobId }
  );

  const groupedApplications = useMemo<Record<string, GroupedApplications>>(() => {
    const applications = data?.applications ?? [];
    return applications.reduce((acc: Record<string, GroupedApplications>, app: Application) => {
      const id = app.job._id;
      if (!acc[id]) {
        acc[id] = { job: app.job, applications: [] };
      }
      acc[id].applications.push(app);
      return acc;
    }, {});
  }, [data?.applications]);

  const handleDownloadResume = (resumeUrl: string) => {
    window.open(resumeUrl, "_blank");
  };

  const formatDate = (date?: string) => {
    if (!date) return "N/A";
    const parsed = new Date(date);
    return isValid(parsed) ? format(parsed, "do MMM yyyy") : "N/A";
  };

  return (
    <DashboardLayout activeMenu="manage-jobs">
      {isLoading && (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto" />
            <p className="mt-4 text-gray-600">Loading applications...</p>
          </div>
        </div>
      )}

      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate("/manage-jobs")}
              className="group flex items-center space-x-2 px-3 py-2 text-sm font-medium text-gray-600 hover:text-white bg-white/50 hover:bg-gradient-to-r hover:from-blue-500 hover:to-blue-600 border border-gray-200 hover:border-transparent rounded-xl transition-all duration-300 shadow-lg shadow-gray-100 hover:shadow-xl"
            >
              <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
              <span>Back</span>
            </button>
            <h1 className="text-xl md:text-2xl font-semibold text-gray-900">
              Applications Overview
            </h1>
          </div>
        </div>

        {/* Main Content */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-0 pb-8">
          {!isLoading && Object.keys(groupedApplications).length === 0 ? (
            <div className="text-center py-16">
              <Users className="mx-auto h-24 w-24 text-gray-300" />
              <h3 className="mt-4 text-lg font-medium text-gray-900">
                No applications available
              </h3>
              <p className="mt-2 text-gray-500">No applications found at the moment.</p>
            </div>
          ) : (
            <div className="space-y-8">
              {Object.values(groupedApplications).map(({ job, applications }) => (
                <div key={job._id} className="bg-white rounded-xl shadow-md overflow-hidden">
                  {/* Job Header */}
                  <div className="bg-gradient-to-r from-blue-500 to-blue-600 px-6 py-4">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                      <div>
                        <h2 className="text-lg font-semibold text-white">{job.title}</h2>
                        <div className="flex flex-wrap items-center gap-4 mt-2 text-blue-100">
                          <div className="flex items-center gap-1">
                            <MapPin className="h-4 w-4" />
                            <span className="text-sm">{job.location}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Briefcase className="h-4 w-4" />
                            <span className="text-sm">{job.type}</span>
                          </div>
                          <span className="text-sm">{job.category}</span>
                        </div>
                      </div>
                      <div className="bg-white/20 backdrop-blur-sm rounded-lg px-3 py-2">
                        <span className="text-sm text-white font-medium">
                          {applications.length} Application
                          {applications.length !== 1 ? "s" : ""}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Applications List */}
                  <div className="p-6 space-y-4">
                    {applications.map((application) => (
                      <div
                        key={application._id}
                        className="flex flex-col md:flex-row md:items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                      >
                        <div className="flex items-center gap-4">
                          {/* Avatar */}
                          <div className="flex-shrink-0">
                            {application.applicant.avatar?.url ? (
                              <img
                                src={application.applicant.avatar.url}
                                alt={application.applicant.name}
                                className="h-12 w-12 rounded-full object-cover"
                              />
                            ) : (
                              <div className="h-12 w-12 rounded-full bg-blue-100 flex items-center justify-center">
                                <span className="text-blue-600 font-semibold">
                                  {getInitials(application.applicant.name)}
                                </span>
                              </div>
                            )}
                          </div>

                          {/* Applicant Info */}
                          <div className="min-w-0 flex-1">
                            <h3 className="font-semibold text-gray-900">
                              {application.applicant.name}
                            </h3>
                            <p className="text-gray-600 text-sm">
                              {application.applicant.email}
                            </p>
                            <div className="flex items-center gap-1 mt-1 text-gray-500 text-xs">
                              <Calendar className="h-3 w-3" />
                              <span>Applied {formatDate(application.createdAt)}</span>
                            </div>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-3 mt-4 md:mt-0">
                          <StatusBadge status={application.status} />

                          {(application.resume?.pdf?.url ?? application.applicant.resume?.url) && (
                            <button
                              onClick={() =>
                                handleDownloadResume(
                                  (application.resume?.pdf?.url ??
                                    application.applicant.resume?.url)!
                                )
                              }
                              className="inline-flex items-center gap-2 px-3 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
                            >
                              <Download className="h-4 w-4" />
                              Resume
                            </button>
                          )}

                          <button
                            onClick={() => setSelectedApplicant(application)}
                            className="inline-flex items-center gap-2 px-3 py-2 bg-gray-100 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-200 transition-colors"
                          >
                            <Eye className="h-4 w-4" />
                            View Profile
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Profile Modal */}
        {selectedApplicant && (
          <ApplicantProfilePreview
            selectedApplicant={selectedApplicant}
            setSelectedApplicant={setSelectedApplicant}
            handleDownloadResume={handleDownloadResume}
            handleClose={() => {
              setSelectedApplicant(null);
              refetch();
            }}
          />
        )}
      </div>
    </DashboardLayout>
  );
};

export default ApplicationViewer;