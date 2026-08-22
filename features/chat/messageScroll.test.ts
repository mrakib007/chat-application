import { describe, expect, it } from "vitest";
import {
  getPreservedScrollTop,
  getMessageScrollDecision,
  isNearBottom,
  preserveScrollAfterPrepend,
  scrollToLatest,
  shouldLoadOlderMessages,
} from "./messageScroll";

describe("message scroll helpers", () => {
  it("follows new messages at the latest point but preserves older-history reading", () => {
    expect(
      getMessageScrollDecision({
        isNewConversation: false,
        messageCountIncreased: true,
        shouldFollowLatest: true,
      }),
    ).toBe("latest");
    expect(
      getMessageScrollDecision({
        isNewConversation: false,
        messageCountIncreased: true,
        shouldFollowLatest: false,
      }),
    ).toBe("preserve");
  });

  it("detects whether the reader is close enough to the bottom", () => {
    expect(isNearBottom({ scrollHeight: 1000, scrollTop: 820, clientHeight: 140 }, 50)).toBe(true);
    expect(isNearBottom({ scrollHeight: 1000, scrollTop: 700, clientHeight: 140 }, 50)).toBe(false);
  });

  it("preserves the viewport offset after older messages are prepended", () => {
    expect(getPreservedScrollTop(180, 900, 1260)).toBe(540);

    const element = { scrollHeight: 1260, scrollTop: 180 };
    preserveScrollAfterPrepend(element, 900, 180);
    expect(element.scrollTop).toBe(540);
  });

  it("scrolls to the end without requiring a DOM implementation in tests", () => {
    const element = {
      scrollHeight: 900,
      scrollTo: (options: { top: number; behavior: ScrollBehavior }) => {
        element.lastScroll = options;
      },
      lastScroll: undefined as { top: number; behavior: ScrollBehavior } | undefined,
    };

    scrollToLatest(element, "smooth");
    expect(element.lastScroll).toEqual({ top: 900, behavior: "smooth" });
  });

  it("loads older history only when the reader reaches the scrollable top", () => {
    expect(
      shouldLoadOlderMessages(
        { scrollHeight: 1800, scrollTop: 24, clientHeight: 600 },
        { hasMore: true, isLoading: false },
      ),
    ).toBe(true);
    expect(
      shouldLoadOlderMessages(
        { scrollHeight: 1800, scrollTop: 24, clientHeight: 600 },
        { hasMore: false, isLoading: false },
      ),
    ).toBe(false);
    expect(
      shouldLoadOlderMessages(
        { scrollHeight: 1800, scrollTop: 120, clientHeight: 600 },
        { hasMore: true, isLoading: false },
      ),
    ).toBe(false);
    expect(
      shouldLoadOlderMessages(
        { scrollHeight: 1800, scrollTop: 24, clientHeight: 600 },
        { hasMore: true, isLoading: true },
      ),
    ).toBe(false);
  });
});
