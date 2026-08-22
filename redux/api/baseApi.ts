import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export const apiTagTypes = [
  "LIST_API",
  "Auth",
  "CurrentUser",
  "Users",
  "User",
  "Conversations",
  "Conversation",
  "Messages",
  "Message",
] as const;

export type ApiTagType = (typeof apiTagTypes)[number];

export const baseApi = createApi({
  reducerPath: "api",
  baseQuery: fetchBaseQuery({
    baseUrl:
      process.env.NEXT_PUBLIC_API_URL ??
      "https://frontend-task-chatapp.onrender.com/api",
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as { auth?: { token?: string | null } }).auth
        ?.token;

      if (token) {
        headers.set("authorization", `Bearer ${token}`);
      }

      return headers;
    },
  }),
  tagTypes: apiTagTypes,
  endpoints: () => ({}),
});
