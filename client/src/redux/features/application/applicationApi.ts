import { apiSlice } from "../api/apiSlice";

export const applicationApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    applyToJob: builder.mutation({
      query: ({ data }) => ({
        url: "apply-to-job",
        method: "POST",
        body: data,
        credentials: "include" as const,
      }),
      invalidatesTags: [{ type: "Application", id: "LIST" }],
    }),
    getMyApplications: builder.query({
      query: () => ({
        url: "my-applications",
        method: "GET",
        credentials: "include" as const,
      }),
      providesTags: [{ type: "Job", id: "LIST" }],
    }),
    getApplicantsForJob: builder.query({
      query: ({ jobId }) => ({
        url: `applicants-for-job/${jobId}`,
        method: "GET",
        credentials: "include" as const,
      }),
      providesTags: [{ type: "Job", id: "LIST" }],
    }),
    getApplicationById: builder.query({
      query: ({ id }) => ({
        url: `get-application/${id}`,
        method: "GET",
        credentials: "include" as const,
      }),
      providesTags: [{ type: "Job", id: "LIST" }],
    }),
    updateApplicationStatus: builder.mutation({
      query: ({ id, data }) => ({
        url: `update-application-status/${id}`,
        method: "PUT",
        body: data,
        credentials: "include" as const,
      }),
      invalidatesTags: [{ type: "Job", id: "LIST" }],
    }),
  }),
});

export const {
  useApplyToJobMutation,
  useGetMyApplicationsQuery,
  useGetApplicantsForJobQuery,
  useGetApplicationByIdQuery,
  useUpdateApplicationStatusMutation,
} = applicationApi;
