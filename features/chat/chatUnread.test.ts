import { describe, expect, it } from "vitest";
import { clearUnreadCount, incrementUnreadCount } from "./chatUnread";

describe("chat unread counts", () => {
  it("increments only the conversation that receives a message", () => {
    const next = incrementUnreadCount({ "conversation-1": 1 }, "conversation-2");

    expect(next).toEqual({ "conversation-1": 1, "conversation-2": 1 });
    expect(incrementUnreadCount(next, "conversation-2")).toEqual({
      "conversation-1": 1,
      "conversation-2": 2,
    });
  });

  it("removes a conversation count when it becomes read", () => {
    expect(clearUnreadCount({ "conversation-1": 2 }, "conversation-1")).toEqual({});
  });
});
