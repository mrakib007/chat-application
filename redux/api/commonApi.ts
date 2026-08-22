import { baseApi } from "./baseApi";
import { resolveCacheTags, type CacheTag, type EntityId } from "./cacheTags";

type QueryParams = Record<
  string,
  string | number | boolean | null | undefined
>;

type ApiRequest = {
  url: string;
  params?: QueryParams;
  providesTags?: CacheTag[];
};

type ApiRequestWithId = ApiRequest & {
  id: EntityId;
};

type MutationRequest<TBody = unknown> = {
  end_point: string;
  body?: TBody;
  invalidatesTags?: CacheTag[];
};

type UpdateRequest<TBody = unknown> = MutationRequest<TBody> & {
  method?: "PATCH" | "PUT" | "POST";
};

function toFormData(body: unknown) {
  if (body instanceof FormData) {
    return body;
  }

  const formData = new FormData();

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return formData;
  }

  Object.entries(body).forEach(([key, value]) => {
    if (value === null || value === undefined) {
      return;
    }

    if (typeof File !== "undefined" && value instanceof File) {
      formData.append(key, value);
      return;
    }

    if (typeof FileList !== "undefined" && value instanceof FileList) {
      Array.from(value).forEach((file) => formData.append(key, file));
      return;
    }

    if (Array.isArray(value)) {
      value.forEach((item) => {
        if (typeof Blob !== "undefined" && item instanceof Blob) {
          formData.append(key, item);
        } else if (typeof item === "object" && item !== null) {
          formData.append(key, JSON.stringify(item));
        } else {
          formData.append(key, String(item));
        }
      });
      return;
    }

    if (typeof value === "object") {
      formData.append(key, JSON.stringify(value));
      return;
    }

    formData.append(key, String(value));
  });

  return formData;
}

export const commonApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getApi: builder.query<unknown, ApiRequest>({
      query: ({ url, params }) => ({
        url,
        method: "GET",
        params,
      }),
      providesTags: (_result, _error, arg) =>
        resolveCacheTags(arg.providesTags),
    }),

    getApiWithId: builder.query<unknown, ApiRequestWithId>({
      query: ({ url, id, params }) => ({
        url: `${url}/${id}`,
        method: "GET",
        params,
      }),
      providesTags: (_result, _error, arg) =>
        resolveCacheTags(arg.providesTags),
    }),

    postApi: builder.mutation<unknown, MutationRequest>({
      query: ({ end_point, body }) => ({
        url: end_point,
        method: "POST",
        body,
      }),
      invalidatesTags: (_result, _error, arg) =>
        resolveCacheTags(arg.invalidatesTags),
    }),

    postJsonApi: builder.mutation<unknown, MutationRequest>({
      query: ({ end_point, body }) => ({
        url: end_point,
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body ?? {}),
      }),
      invalidatesTags: (_result, _error, arg) =>
        resolveCacheTags(arg.invalidatesTags),
    }),

    postFormDataApi: builder.mutation<unknown, MutationRequest>({
      query: ({ end_point, body }) => ({
        url: end_point,
        method: "POST",
        body: toFormData(body),
      }),
      invalidatesTags: (_result, _error, arg) =>
        resolveCacheTags(arg.invalidatesTags),
    }),

    updateApi: builder.mutation<unknown, UpdateRequest>({
      query: ({ end_point, body, method = "PATCH" }) => ({
        url: end_point,
        method,
        body,
      }),
      invalidatesTags: (_result, _error, arg) =>
        resolveCacheTags(arg.invalidatesTags),
    }),

    updateJsonApi: builder.mutation<unknown, UpdateRequest>({
      query: ({ end_point, body, method = "PUT" }) => ({
        url: end_point,
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body ?? {}),
      }),
      invalidatesTags: (_result, _error, arg) =>
        resolveCacheTags(arg.invalidatesTags),
    }),

    updateFormDataApi: builder.mutation<unknown, UpdateRequest>({
      query: ({ end_point, body, method = "PUT" }) => ({
        url: end_point,
        method,
        body: toFormData(body),
      }),
      invalidatesTags: (_result, _error, arg) =>
        resolveCacheTags(arg.invalidatesTags),
    }),

    deleteApi: builder.mutation<unknown, MutationRequest>({
      query: ({ end_point, body }) => ({
        url: end_point,
        method: "DELETE",
        body,
      }),
      invalidatesTags: (_result, _error, arg) =>
        resolveCacheTags(arg.invalidatesTags),
    }),
  }),
});

export const {
  useGetApiQuery,
  useGetApiWithIdQuery,
  usePostApiMutation,
  usePostJsonApiMutation,
  usePostFormDataApiMutation,
  useUpdateApiMutation,
  useUpdateJsonApiMutation,
  useUpdateFormDataApiMutation,
  useDeleteApiMutation,
} = commonApi;
