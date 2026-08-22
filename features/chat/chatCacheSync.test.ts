import { describe, expect, it } from "vitest";
import type { Conversation, Message, MessagePage } from "../../types/domain";
import {
  mergeConversationPreview,
  mergeMessageIntoPage,
} from "./chatCacheSync";

const message: Message = {
  id: "message-new",
  conversationId: "conversation-1",
  senderId: "user-2",
  text: "New message",
  createdAt: "2026-08-22T03:00:00.000Z",
};

describe("chat cache synchronization helpers", () => {
  it("prepends a new message and ignores duplicate events", () => {
    const page: MessagePage = {
      messages: [
        {
          ...message,
          id: "message-old",
          text: "Older message",
          createdAt: "2026-08-22T02:00:00.000Z",
        },
      ],
      hasMore: false,
    };

    mergeMessageIntoPage(page, message);
    mergeMessageIntoPage(page, message);

    expect(page.messages.map(({ id }) => id)).toEqual(["message-new", "message-old"]);
  });

  it("updates the latest preview and moves the conversation to the front", () => {
    const conversations: Conversation[] = [
      { id: "conversation-2", type: "direct", updatedAt: "2026-08-22T03:00:00.000Z" },
      { id: "conversation-1", type: "direct", updatedAt: "2026-08-22T02:00:00.000Z" },
    ];

    expect(mergeConversationPreview(conversations, message)).toEqual([
      {
        ...conversations[1],
        lastMessage: message,
        updatedAt: message.createdAt,
      },
      conversations[0],
    ]);
  });
});
