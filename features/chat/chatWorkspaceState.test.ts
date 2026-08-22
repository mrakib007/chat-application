import { describe, expect, it } from "vitest";
import {
  getInitialConversationId,
  getMobileViewAfterBack,
  getMobileViewAfterSelection,
} from "./chatWorkspaceState";

describe("chat workspace state helpers", () => {
  it("selects the first conversation when the list becomes available", () => {
    expect(getInitialConversationId([{ id: "conversation-1" }])).toBe("conversation-1");
    expect(getInitialConversationId([])).toBeNull();
  });

  it("opens the thread after selecting a conversation on mobile", () => {
    expect(getMobileViewAfterSelection()).toBe("thread");
  });

  it("returns to the conversation list from a mobile thread", () => {
    expect(getMobileViewAfterBack()).toBe("list");
  });
});
