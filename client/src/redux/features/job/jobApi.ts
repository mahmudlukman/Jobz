import { apiSlice } from "../api/apiSlice";

export const jobApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    createJob: builder.mutation({
      query: ({ data }) => ({
        url: "create-job",
        method: "POST",
        body: data,
        credentials: "include" as const,
      }),
      invalidatesTags: [{ type: "Job", id: "LIST" }],
    }),
    updateJob: builder.mutation({
      query: ({ id, data }) => ({
        url: `update-job/${id}`,
        method: "PUT",
        body: data,
        credentials: "include" as const,
      }),
      invalidatesTags: [{ type: "Job", id: "LIST" }],
    }),
    getJobs: builder.query({
      query: (params = {}) => {
        const searchParams = new URLSearchParams();
        const {
          keyword,
          location,
          category,
          type,
          minSalary,
          maxSalary,
          userId,
        } = params;
        if (keyword) searchParams.append("keyword", keyword);
        if (location) searchParams.append("location", location);
        if (category) searchParams.append("category", category);
        if (type) searchParams.append("type", type);
        if (minSalary) searchParams.append("minSalary", minSalary);
        if (maxSalary) searchParams.append("maxSalary", maxSalary);
        if (userId) searchParams.append("userId", userId);
        const queryString = searchParams.toString();
        return {
          url: queryString ? `jobs?${queryString}` : "jobs",
          method: "GET",
          credentials: "include" as const,
        };
      },
      providesTags: [{ type: "Job", id: "LIST" }],
    }),
    getJobById: builder.query({
      query: ({ id }) => ({
        url: `job/${id}`,
        method: "GET",
        credentials: "include" as const,
      }),
      providesTags: [{ type: "Job", id: "LIST" }],
    }),
    getJobsEmployer: builder.query({
      query: () => ({
        url: "employer-jobs",
        method: "GET",
        credentials: "include" as const,
      }),
      providesTags: [{ type: "Job", id: "LIST" }],
    }),
    toggleCloseJob: builder.mutation({
      query: ({ id }) => ({
        url: `toggle-close-job/${id}`,
        method: "PUT",
        credentials: "include" as const,
      }),
      invalidatesTags: [{ type: "Job", id: "LIST" }],
    }),
    deleteJob: builder.mutation({
      query: ({ id }) => ({
        url: `delete-job/${id}`,
        method: "DELETE",
        credentials: "include" as const,
      }),
      invalidatesTags: [{ type: "Job", id: "LIST" }],
    }),
  }),
});

export const {
  useCreateJobMutation,
  useUpdateJobMutation,
  useGetJobsQuery,
  useGetJobByIdQuery,
  useGetJobsEmployerQuery,
  useToggleCloseJobMutation,
  useDeleteJobMutation,
} = jobApi;