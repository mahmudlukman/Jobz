import { apiSlice } from "../api/apiSlice";

export const savedJobApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    saveJob: builder.mutation({
      query: ({ id }) => ({
        url: `save-job/${id}`,
        method: "POST",
        credentials: "include" as const,
      }),
      invalidatesTags: [
        { type: "Job", id: "SAVED" },
        { type: "Job", id: "LIST" },
      ],
    }),
    unsaveJob: builder.mutation({
      query: ({ id }) => ({
        url: `unsave-job/${id}`,
        method: "POST",
        credentials: "include" as const,
      }),
      invalidatesTags: [
        { type: "Job", id: "SAVED" },
        { type: "Job", id: "LIST" },
      ],
    }),
    getSavedJobs: builder.query({
      query: () => ({
        url: "saved-jobs",
        method: "GET",
        credentials: "include" as const,
      }),
      providesTags: [{ type: "Job", id: "SAVED" }],
    }),
  }),
});

export const {
  useGetSavedJobsQuery,
  useSaveJobMutation,
  useUnsaveJobMutation,
} = savedJobApi;
