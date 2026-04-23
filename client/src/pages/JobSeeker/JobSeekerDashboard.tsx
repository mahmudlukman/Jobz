import { useState, useEffect } from "react";
import { Search, Filter, Grid, List, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import toast from "react-hot-toast";

import LoadingSpinner from "../../components/LoadingSpinner";
import FilterContent from "./components/FilterContent";
import SearchHeader from "./components/SearchHeader";
import Navbar from "../../components/Layout/Navbar";
import JobCard from "../../components/Cards/JobCard";
import { useGetJobsQuery } from "../../redux/features/job/jobApi";
import { useApplyToJobMutation } from "../../redux/features/application/applicationApi";
import type { Job, RootState, ServerError } from "../../@types";
import {
  useSaveJobMutation,
  useUnsaveJobMutation,
} from "../../redux/features/savedJob/savedJobApi";

// ─── Types ────────────────────────────────────────────────────────────────────

interface Filters {
  keyword: string;
  location: string;
  category: string;
  type: string;
  minSalary: number;
  maxSalary: number;
}

const emptyFilters: Filters = {
  keyword: "",
  location: "",
  category: "",
  type: "",
  minSalary: 0,
  maxSalary: 0,
};

// ─── Main Component ───────────────────────────────────────────────────────────

const JobSeekerDashboard = () => {
  const navigate = useNavigate();
  const user = useSelector((state: RootState) => state.auth.user);
  const [saveJob] = useSaveJobMutation();
  const [unsaveJob] = useUnsaveJobMutation();

  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [filters, setFilters] = useState<Filters>(emptyFilters);
  const [debouncedFilters, setDebouncedFilters] =
    useState<Filters>(emptyFilters);
  const [expandedSections, setExpandedSections] = useState<
    Record<string, boolean>
  >({
    jobType: true,
    salary: true,
    categories: true,
  });

  // Debounce filter changes by 500ms before passing to RTK Query
  useEffect(() => {
    const id = setTimeout(() => setDebouncedFilters(filters), 500);
    return () => clearTimeout(id);
  }, [filters]);

  const { data, isLoading } = useGetJobsQuery({
    ...debouncedFilters,
    userId: user?._id,
  });

  const [applyToJob] = useApplyToJobMutation();

  const jobs = Array.isArray(data) ? data : (data?.jobsWithExtras ?? []);

  const handleFilterChange = (key: keyof Filters, value: string | number) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const toggleSection = (section: string) => {
    setExpandedSections((prev) => ({ ...prev, [section]: !prev[section] }));
  };

  const clearAllFilters = () => setFilters(emptyFilters);

  const handleApply = async (jobId: string) => {
    try {
      await applyToJob({ data: { jobId } }).unwrap();
      toast.success("Applied to job successfully!");
      // invalidatesTags on applyToJob refetches jobs automatically
    } catch (err: unknown) {
      const serverError = err as ServerError;
      const errorMessage =
        serverError.data?.message || serverError.message || "Activation failed";
      toast.error(errorMessage);
    }
  };

  // Save/unsave would need dedicated RTK Query endpoints — keeping as-is
  // until saveJob/unsaveJob mutations are added to jobApi
  const handleToggleSave = async (jobId: string, isSaved: boolean) => {
    if (!jobId) {
      toast.error("Invalid job");
      return;
    }
    try {
      if (isSaved) {
        await unsaveJob({ id: jobId }).unwrap();
        toast.success("Job removed successfully!");
      } else {
        await saveJob({ id: jobId }).unwrap();
        toast.success("Job saved successfully!");
      }
    } catch (err: unknown) {
      const serverError = err as ServerError;
      const errorMessage =
        serverError.data?.message || serverError.message || "Activation failed";
      toast.error(errorMessage);
    }
  };

  if (jobs.length === 0 && isLoading) return <LoadingSpinner />;

  return (
    <div className="bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <Navbar />

      <div className="min-h-screen mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 lg:py-8">
          <SearchHeader
            filters={filters}
            handleFilterChange={handleFilterChange}
          />

          <div className="flex gap-6 lg:gap-8">
            {/* Desktop Sidebar */}
            <div className="hidden lg:block w-80 flex-shrink-0">
              <div className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-lg border border-white/20 p-6 sticky top-20">
                <h3 className="font-bold text-gray-900 text-xl mb-6">
                  Filter Jobs
                </h3>
                <FilterContent
                  toggleSection={toggleSection}
                  clearAllFilters={clearAllFilters}
                  expandedSections={expandedSections}
                  filters={filters}
                  handleFilterChange={handleFilterChange}
                />
              </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 min-w-0">
              {/* Results Header */}
              <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-6 lg:mb-8 gap-4">
                <p className="text-gray-600 text-sm lg:text-base">
                  Showing{" "}
                  <span className="font-bold text-gray-900">{jobs.length}</span>{" "}
                  jobs
                </p>

                <div className="flex items-center justify-between lg:justify-end gap-4">
                  <button
                    onClick={() => setShowMobileFilters(true)}
                    className="lg:hidden flex items-center gap-2 bg-white px-4 py-2 rounded-xl border border-gray-200 font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                  >
                    <Filter className="w-4 h-4" />
                    Filters
                  </button>

                  <div className="flex items-center border border-gray-200 rounded-xl p-1 bg-white">
                    <button
                      onClick={() => setViewMode("grid")}
                      className={`p-2 rounded-lg transition-colors ${
                        viewMode === "grid"
                          ? "bg-blue-600 text-white shadow-sm"
                          : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                      }`}
                    >
                      <Grid className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setViewMode("list")}
                      className={`p-2 rounded-lg transition-colors ${
                        viewMode === "list"
                          ? "bg-blue-600 text-white shadow-sm"
                          : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                      }`}
                    >
                      <List className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Job Grid / Empty State */}
              {jobs.length === 0 ? (
                <div className="text-center py-16 lg:py-20 bg-white/60 backdrop-blur-xl rounded-2xl border border-white/20">
                  <Search className="w-16 h-16 mx-auto text-gray-400 mb-6" />
                  <h3 className="text-xl lg:text-2xl font-bold text-gray-900 mb-3">
                    No jobs found
                  </h3>
                  <p className="text-gray-600 mb-6">
                    Try adjusting your search criteria or filters.
                  </p>
                  <button
                    onClick={clearAllFilters}
                    className="bg-blue-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-blue-700 transition-colors"
                  >
                    Clear All Filters
                  </button>
                </div>
              ) : (
                <div
                  className={
                    viewMode === "grid"
                      ? "grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-2 gap-4 lg:gap-6"
                      : "space-y-4 lg:space-y-6"
                  }
                >
                  {jobs.map((job: Job) => (
                    <JobCard
                      key={job._id}
                      job={job}
                      onClick={() => navigate(`/job/${job._id}`)}
                      onToggleSave={() =>
                        handleToggleSave(job._id, job.isSaved ?? false)
                      }
                      onApply={() => handleApply(job._id)}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Mobile Filter Overlay */}
        {showMobileFilters && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div
              className="fixed inset-0 bg-black/50"
              onClick={() => setShowMobileFilters(false)}
            />
            <div className="fixed inset-y-0 right-0 w-full max-w-sm bg-white shadow-xl">
              <div className="flex items-center justify-between p-6 border-b border-gray-200">
                <h3 className="font-bold text-gray-900 text-lg">Filters</h3>
                <button
                  onClick={() => setShowMobileFilters(false)}
                  className="p-2 hover:bg-gray-100 rounded-xl transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-6 overflow-y-auto h-full pb-20">
                <FilterContent
                  toggleSection={toggleSection}
                  clearAllFilters={clearAllFilters}
                  expandedSections={expandedSections}
                  filters={filters}
                  handleFilterChange={handleFilterChange}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default JobSeekerDashboard;
