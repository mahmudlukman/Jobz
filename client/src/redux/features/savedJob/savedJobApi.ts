import { apiSlice } from "../api/apiSlice";

export const savedJobApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    saveJob: builder.mutation({
      query: (data) => ({
        url: "save-job",
        method: "POST",
        body: data,
        credentials: "include" as const,
      }),
      invalidatesTags: [{ type: "SavedJob", id: "LIST" }],
    }),
    unsaveJob: builder.mutation({
      query: (data) => ({
        url: "unsave-job",
        method: "POST",
        body: data,
        credentials: "include" as const,
      }),
      invalidatesTags: [{ type: "SavedJob", id: "LIST" }],
    }),
    getMySavedJobs: builder.query({
      query: () => ({
        url: "get-my-saved-jobs",
        method: "GET",
        credentials: "include" as const,
      }),
      providesTags: [{ type: "SavedJob", id: "LIST" }],
    }),
  }),
});

export const {
  useGetMySavedJobsQuery,
  useSaveJobMutation,
  useUnsaveJobMutation,
} = savedJobApi;
