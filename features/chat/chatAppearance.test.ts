import { describe, expect, it } from "vitest";
import {
  CHAT_APPEARANCE_STORAGE_PREFIX,
  DEFAULT_CHAT_APPEARANCE,
  getChatAppearanceStorageKey,
  normalizeChatAppearance,
  readChatAppearance,
  writeChatAppearance,
} from "./chatAppearance";

describe("chat appearance persistence", () => {
  it("uses a conversation-scoped key and the default appearance", () => {
    expect(DEFAULT_CHAT_APPEARANCE.depth).toBe(40);
    expect(getChatAppearanceStorageKey("conversation-1")).toBe(
      `${CHAT_APPEARANCE_STORAGE_PREFIX}.conversation-1`,
    );
    expect(readChatAppearance("conversation-1", new MapStorage())).toEqual(DEFAULT_CHAT_APPEARANCE);
  });

  it("normalizes saved values without allowing invalid theme or depth data", () => {
    expect(
      normalizeChatAppearance({
        themeId: "coast",
        colorId: "violet",
        depth: 130,
        emoji: "🎉",
      }),
    ).toEqual({
      themeId: "coast",
      colorId: "violet",
      depth: 100,
      emoji: "🎉",
    });

    expect(normalizeChatAppearance({ themeId: "unknown", depth: -4 })).toEqual({
      ...DEFAULT_CHAT_APPEARANCE,
      depth: 0,
    });
  });

  it("writes and reads a conversation appearance from storage", () => {
    const storage = new MapStorage();
    const appearance = { ...DEFAULT_CHAT_APPEARANCE, themeId: "night", colorId: "rose", depth: 72 } as const;

    writeChatAppearance("conversation-1", appearance, storage);

    expect(readChatAppearance("conversation-1", storage)).toEqual(appearance);
  });
});

class MapStorage implements Storage {
  private values = new Map<string, string>();

  get length() {
    return this.values.size;
  }

  clear() {
    this.values.clear();
  }

  getItem(key: string) {
    return this.values.get(key) ?? null;
  }

  key(index: number) {
    return Array.from(this.values.keys())[index] ?? null;
  }

  removeItem(key: string) {
    this.values.delete(key);
  }

  setItem(key: string, value: string) {
    this.values.set(key, value);
  }
}
