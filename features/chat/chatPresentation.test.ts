import { describe, expect, it } from "vitest";
import type { Conversation } from "../../types/domain";
import {
  getConversationInitials,
  getConversationTitle,
} from "./chatPresentation";

describe("chat presentation helpers", () => {
  it("uses the other participant as the title for direct chats", () => {
    const conversation: Conversation = {
      id: "conversation-1",
      type: "direct",
      participant: {
        id: "user-2",
        name: "Grace Hopper",
        phone: "+15550000002",
      },
    };

    expect(getConversationTitle(conversation, "user-1")).toBe("Grace Hopper");
    expect(getConversationInitials(conversation, "user-1")).toBe("GH");
  });

  it("uses the group name and a stable fallback for groups", () => {
    expect(
      getConversationTitle({ id: "group-1", type: "group", name: "Project Team" }, "user-1"),
    ).toBe("Project Team");
    expect(getConversationInitials({ id: "group-1", type: "group" }, "user-1")).toBe("GR");
  });
});
