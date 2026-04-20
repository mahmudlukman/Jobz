import { apiSlice } from "../api/apiSlice";

export const analyticsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getEmployerAnalytics: builder.query({
      query: () => ({
        url: "employer-analytics",
        method: "GET",
        credentials: "include" as const,
      }),
      providesTags: [{ type: "Job", id: "LIST" }],
    }),
  }),
});

export const { useGetEmployerAnalyticsQuery } = analyticsApi;
