import { describe, expect, it } from "vitest";
import {
  chatApi,
  normalizeConversationListResponse,
  normalizeConversationResponse,
  normalizeMessageResponse,
  normalizeMessagePageResponse,
  normalizeUserResponse,
} from "./chatApi";

describe("chatApi", () => {
  it("registers the user and conversation endpoints", () => {
    expect(chatApi.endpoints.getConversations).toBeDefined();
    expect(chatApi.endpoints.searchUsers).toBeDefined();
    expect(chatApi.endpoints.startConversation).toBeDefined();
    expect(chatApi.endpoints.createGroup).toBeDefined();
    expect(chatApi.endpoints.getMessages).toBeDefined();
    expect(chatApi.endpoints.sendMessage).toBeDefined();
  });

  it("normalizes user and conversation list responses", () => {
    expect(
      normalizeConversationListResponse({
        data: [
          {
            _id: "conversation-1",
            type: "direct",
            lastMessage: {},
            updatedAt: "2026-08-22T02:21:28.952Z",
            participant: {
              _id: "user-2",
              name: "Grace Hopper",
              phone: "+15550000002",
            },
          },
        ],
      }),
    ).toEqual([
      {
        id: "conversation-1",
        type: "direct",
        lastMessage: null,
        updatedAt: "2026-08-22T02:21:28.952Z",
        participant: {
          id: "user-2",
          name: "Grace Hopper",
          phone: "+15550000002",
        },
      },
    ]);

    expect(
      normalizeUserResponse({
        _id: "user-3",
        name: "Katherine Johnson",
        phone: "+15550000003",
      }),
    ).toEqual({
      id: "user-3",
      name: "Katherine Johnson",
      phone: "+15550000003",
    });
  });

  it("keeps a partial conversation message preview without requiring a message id", () => {
    expect(
      normalizeConversationListResponse({
        data: [
          {
            _id: "conversation-4",
            type: "direct",
            lastMessage: {
              text: "The preview does not include a message id.",
              createdAt: "2026-08-22T03:21:32.032Z",
            },
            participant: {
              _id: "user-4",
              name: "Grace Hopper",
              phone: "+15550000004",
            },
          },
        ],
      }),
    ).toMatchObject([
      {
        id: "conversation-4",
        lastMessage: {
          text: "The preview does not include a message id.",
          createdAt: "2026-08-22T03:21:32.032Z",
        },
      },
    ]);
  });

  it("normalizes direct-create and group responses into one model", () => {
    expect(
      normalizeConversationResponse({
        _id: "conversation-2",
        participants: ["user-1", "user-2"],
        createdAt: "2026-08-22T02:21:28.952Z",
      }),
    ).toEqual({
      id: "conversation-2",
      type: "direct",
      participantIds: ["user-1", "user-2"],
      createdAt: "2026-08-22T02:21:28.952Z",
    });

    expect(
      normalizeConversationResponse({
        _id: "conversation-3",
        type: "group",
        name: "Project Team",
        createdBy: "user-1",
        admins: ["user-1"],
        participants: [
          { _id: "user-1", name: "Ada", phone: "+15550000001" },
          { _id: "user-2", name: "Grace", phone: "+15550000002" },
        ],
      }),
    ).toMatchObject({
      id: "conversation-3",
      type: "group",
      name: "Project Team",
      createdBy: "user-1",
      adminIds: ["user-1"],
      participants: [
        { id: "user-1", name: "Ada" },
        { id: "user-2", name: "Grace" },
      ],
    });
  });

  it("normalizes message identifiers at the API boundary", () => {
    expect(
      normalizeMessageResponse({
        _id: "message-1",
        conversation: "conversation-1",
        sender: "user-1",
        text: "Hello",
        createdAt: "2026-08-22T02:21:32.032Z",
      }),
    ).toEqual({
      id: "message-1",
      conversationId: "conversation-1",
      senderId: "user-1",
      text: "Hello",
      createdAt: "2026-08-22T02:21:32.032Z",
    });
  });

  it("normalizes millisecond timestamps from live message events", () => {
    const createdAt = Date.UTC(2026, 7, 22, 9, 0);

    expect(
      normalizeMessageResponse({
        id: "message-live-1",
        conversation: "conversation-1",
        sender: "user-2",
        text: "Live update",
        createdAt,
      }),
    ).toMatchObject({
      id: "message-live-1",
      createdAt: new Date(createdAt).toISOString(),
    });
  });

  it("normalizes a paginated message response", () => {
    expect(
      normalizeMessagePageResponse({
        messages: [
          {
            _id: "message-1",
            conversation: "conversation-1",
            sender: "user-1",
            text: "Hello",
            createdAt: "2026-08-22T02:21:32.032Z",
          },
        ],
        hasMore: true,
      }),
    ).toEqual({
      messages: [
        {
          id: "message-1",
          conversationId: "conversation-1",
          senderId: "user-1",
          text: "Hello",
          createdAt: "2026-08-22T02:21:32.032Z",
        },
      ],
      hasMore: true,
    });
  });
});
