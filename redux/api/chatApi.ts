import { baseApi } from "./baseApi";
import type {
  ApiConversationListItem,
  ApiDirectConversation,
  ApiGroupConversation,
  ApiMessage,
  ApiMessagePageResponse,
  ApiUser,
  CreateGroupRequest,
  GetMessagesRequest,
  SearchUsersRequest,
  SendMessageRequest,
  StartConversationRequest,
} from "../../types/api";
import type {
  Conversation,
  Message,
  MessagePage,
  MessagePreview,
  User,
} from "../../types/domain";

type RecordValue = Record<string, unknown>;

function isRecord(value: unknown): value is RecordValue {
  return typeof value === "object" && value !== null;
}

function requiredString(value: unknown, fieldName: string): string {
  if (typeof value !== "string" || value.length === 0) {
    throw new Error(`The API response is missing ${fieldName}.`);
  }

  return value;
}

function requiredTimestamp(value: unknown, fieldName: string): string {
  if (typeof value === "number" && Number.isFinite(value)) {
    const timestamp = new Date(value);
    if (!Number.isNaN(timestamp.getTime())) return timestamp.toISOString();
  }

  return requiredString(value, fieldName);
}

function optionalString(value: unknown): string | undefined {
  return typeof value === "string" && value.length > 0 ? value : undefined;
}

function normalizeUser(value: unknown): User {
  if (!isRecord(value)) {
    throw new Error("The API did not return a valid user.");
  }

  const user: User = {
    id: requiredString(value.id ?? value._id, "user id"),
    name: requiredString(value.name, "user name"),
    phone: requiredString(value.phone, "user phone"),
  };
  const createdAt = optionalString(value.createdAt);

  if (createdAt) {
    user.createdAt = createdAt;
  }

  return user;
}

export function normalizeUserResponse(response: unknown): User {
  return normalizeUser(response);
}

function normalizeMessage(value: unknown): Message | null {
  if (!isRecord(value) || Object.keys(value).length === 0) {
    return null;
  }

  return {
    id: requiredString(value.id ?? value._id, "message id"),
    conversationId: requiredString(
      value.conversationId ?? value.conversation,
      "message conversation",
    ),
    senderId: requiredString(value.senderId ?? value.sender, "message sender"),
    text: requiredString(value.text, "message text"),
    createdAt: requiredTimestamp(value.createdAt, "message createdAt"),
  };
}

function normalizeMessagePreview(value: unknown): MessagePreview | null {
  if (!isRecord(value) || Object.keys(value).length === 0) {
    return null;
  }

  const text = optionalString(value.text);
  if (!text) {
    return null;
  }

  const preview: MessagePreview = { text };
  const id = optionalString(value.id ?? value._id);
  const conversationId = optionalString(value.conversationId ?? value.conversation);
  const senderId = optionalString(value.senderId ?? value.sender);
  const createdAt = optionalString(value.createdAt);

  if (id) preview.id = id;
  if (conversationId) preview.conversationId = conversationId;
  if (senderId) preview.senderId = senderId;
  if (createdAt) preview.createdAt = createdAt;

  return preview;
}

export function normalizeMessageResponse(response: unknown): Message {
  const message = normalizeMessage(response);
  if (!message) {
    throw new Error("The API did not return a valid message.");
  }

  return message;
}

export function normalizeMessagePageResponse(response: unknown): MessagePage {
  if (!isRecord(response) || !Array.isArray(response.messages)) {
    throw new Error("The API did not return a message page.");
  }

  const page: MessagePage = {
    messages: response.messages.map(normalizeMessageResponse),
    hasMore: response.hasMore === true,
  };
  const before = optionalString(response.before);

  if (before) {
    page.before = before;
  }

  return page;
}

function normalizeConversation(value: unknown): Conversation {
  if (!isRecord(value)) {
    throw new Error("The API did not return a valid conversation.");
  }

  const rawType = value.type === "group" ? "group" : "direct";
  const conversation: Conversation = {
    id: requiredString(value.id ?? value._id, "conversation id"),
    type: rawType,
  };

  const name = optionalString(value.name);
  const createdAt = optionalString(value.createdAt);
  const updatedAt = optionalString(value.updatedAt);
  const createdBy = optionalString(value.createdBy);

  if (name) conversation.name = name;
  if (createdAt) conversation.createdAt = createdAt;
  if (updatedAt) conversation.updatedAt = updatedAt;
  if (createdBy) conversation.createdBy = createdBy;

  if (Array.isArray(value.participants)) {
    if (value.participants.every((participant) => typeof participant === "string")) {
      conversation.participantIds = value.participants as string[];
    } else {
      conversation.participants = value.participants.map(normalizeUser);
    }
  }

  if (Array.isArray(value.admins)) {
    conversation.adminIds = value.admins.filter(
      (admin): admin is string => typeof admin === "string",
    );
  }

  if (value.participant !== undefined) {
    conversation.participant = normalizeUser(value.participant);
  }

  if (value.lastMessage !== undefined) {
    conversation.lastMessage = normalizeMessagePreview(value.lastMessage);
  }

  return conversation;
}

export function normalizeConversationResponse(response: unknown): Conversation {
  return normalizeConversation(response);
}

export function normalizeConversationListResponse(
  response: unknown,
): Conversation[] {
  const items = Array.isArray(response)
    ? response
    : isRecord(response) && Array.isArray(response.data)
      ? response.data
      : null;

  if (!items) {
    throw new Error("The API did not return a conversation list.");
  }

  return items.map(normalizeConversation);
}

export function normalizeUserListResponse(response: unknown): User[] {
  const users = Array.isArray(response)
    ? response
    : isRecord(response) && Array.isArray(response.data)
      ? response.data
      : null;

  if (!users) {
    throw new Error("The API did not return a user list.");
  }

  return users.map(normalizeUser);
}

export const chatApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getConversations: builder.query<Conversation[], void>({
      query: () => ({
        url: "/conversations",
        method: "GET",
      }),
      transformResponse: normalizeConversationListResponse,
      providesTags: (result) => [
        { type: "Conversations", id: "LIST" },
        ...(result ?? []).map(({ id }) => ({ type: "Conversation" as const, id })),
      ],
    }),

    searchUsers: builder.query<User[], SearchUsersRequest>({
      query: ({ q }) => ({
        url: "/users/search",
        method: "GET",
        params: { q: q.trim() },
      }),
      transformResponse: normalizeUserListResponse,
      providesTags: (result) => [
        { type: "Users", id: "LIST" },
        ...(result ?? []).map(({ id }) => ({ type: "User" as const, id })),
      ],
    }),

    startConversation: builder.mutation<Conversation, StartConversationRequest>({
      query: (body) => ({
        url: "/conversations",
        method: "POST",
        body,
      }),
      transformResponse: normalizeConversationResponse,
      invalidatesTags: [{ type: "Conversations", id: "LIST" }],
    }),

    createGroup: builder.mutation<Conversation, CreateGroupRequest>({
      query: (body) => ({
        url: "/conversations/group",
        method: "POST",
        body,
      }),
      transformResponse: normalizeConversationResponse,
      invalidatesTags: [{ type: "Conversations", id: "LIST" }],
    }),

    getMessages: builder.query<MessagePage, GetMessagesRequest>({
      query: ({ conversationId, limit, before }) => ({
        url: `/conversations/${conversationId}/messages`,
        method: "GET",
        params: {
          ...(limit ? { limit } : {}),
          ...(before ? { before } : {}),
        },
      }),
      transformResponse: normalizeMessagePageResponse,
      providesTags: (result, _error, { conversationId }) => [
        { type: "Messages", id: conversationId },
        ...(result?.messages ?? []).map(({ id }) => ({ type: "Message" as const, id })),
      ],
    }),

    sendMessage: builder.mutation<Message, SendMessageRequest>({
      query: (body) => ({
        url: "/messages",
        method: "POST",
        body,
      }),
      transformResponse: normalizeMessageResponse,
      invalidatesTags: (_result, _error, { conversationId }) => [
        { type: "Messages", id: conversationId },
        { type: "Conversation", id: conversationId },
        { type: "Conversations", id: "LIST" },
      ],
      onQueryStarted: async ({ conversationId }, { dispatch, queryFulfilled }) => {
        try {
          const { data: message } = await queryFulfilled;
          dispatch(
            chatApi.util.updateQueryData(
              "getConversations",
              undefined,
              (draft) => {
                const conversation = draft.find(({ id }) => id === conversationId);
                if (conversation) {
                  conversation.lastMessage = message;
                  conversation.updatedAt = message.createdAt;
                }
              },
            ),
          );
          dispatch(
            chatApi.util.updateQueryData(
              "getMessages",
              { conversationId, limit: 30 },
              (draft) => {
                if (!draft.messages.some(({ id }) => id === message.id)) {
                  draft.messages.unshift(message);
                }
              },
            ),
          );
        } catch {
          // The mutation hook exposes the error to the composer.
        }
      },
    }),
  }),
});

export const {
  useGetConversationsQuery,
  useLazySearchUsersQuery,
  useSearchUsersQuery,
  useStartConversationMutation,
  useCreateGroupMutation,
  useGetMessagesQuery,
  useLazyGetMessagesQuery,
  useSendMessageMutation,
} = chatApi;

export type {
  ApiConversationListItem,
  ApiDirectConversation,
  ApiGroupConversation,
  ApiMessage,
  ApiMessagePageResponse,
  ApiUser,
};
