import { baseApi } from "./baseApi";
import type { AuthSession, AuthUser, LoginRequest } from "../../types/auth";

type RecordValue = Record<string, unknown>;

function isRecord(value: unknown): value is RecordValue {
  return typeof value === "object" && value !== null;
}

function unwrapPayload(response: unknown): unknown {
  if (!isRecord(response) || !("data" in response)) {
    return response;
  }

  return response.data;
}

function normalizeAuthUser(value: unknown): AuthUser {
  if (!isRecord(value)) {
    throw new Error("The API did not return a valid user.");
  }

  const id =
    (typeof value.id === "string" && value.id) ||
    (typeof value._id === "string" && value._id);

  if (!id || typeof value.name !== "string" || typeof value.phone !== "string") {
    throw new Error("The API user is missing a required field.");
  }

  return {
    ...value,
    id,
  } as AuthUser;
}

export function normalizeCurrentUserResponse(response: unknown): AuthUser {
  const payload = unwrapPayload(response);
  if (isRecord(payload) && isRecord(payload.user)) {
    return normalizeAuthUser(payload.user);
  }

  return normalizeAuthUser(payload);
}

export function normalizeLoginResponse(response: unknown): AuthSession {
  const payload = unwrapPayload(response);
  const session = isRecord(payload) && isRecord(payload.session) ? payload.session : payload;

  if (!isRecord(session)) {
    throw new Error("Login response did not contain a valid session.");
  }

  const token =
    (typeof session.token === "string" && session.token) ||
    (typeof session.accessToken === "string" && session.accessToken);

  if (!token) {
    throw new Error("Login response did not contain an access token.");
  }

  return {
    token,
    user: isRecord(session.user) ? normalizeAuthUser(session.user) : null,
  };
}

export const authApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    login: builder.mutation<AuthSession, LoginRequest>({
      query: (credentials) => ({
        url: "/auth/login",
        method: "POST",
        body: credentials,
      }),
      transformResponse: normalizeLoginResponse,
      invalidatesTags: ["Auth", "CurrentUser"],
    }),

    currentUser: builder.query<AuthUser, void>({
      query: () => ({
        url: "/auth/me",
        method: "GET",
      }),
      transformResponse: normalizeCurrentUserResponse,
      providesTags: ["CurrentUser"],
    }),
  }),
});

export const { useLoginMutation, useCurrentUserQuery } = authApi;
