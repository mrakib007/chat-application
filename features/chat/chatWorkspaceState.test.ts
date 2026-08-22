import { describe, expect, it } from "vitest";
import {
  getInitialConversationId,
  getMobileViewAfterBack,
  getMobileViewAfterSelection,
  isAppearancePanelOpen,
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

  it("does not open appearance settings when there is no selected conversation", () => {
    expect(isAppearancePanelOpen(null, null)).toBe(false);
    expect(isAppearancePanelOpen("conversation-1", "conversation-1")).toBe(true);
  });
});
