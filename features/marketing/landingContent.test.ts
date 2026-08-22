import { describe, expect, it } from "vitest";
import {
  getNextReadingDemoState,
  getPreviewMotionClass,
  getReadingDemoAnnouncement,
  landingFeatureCards,
  type ReadingDemoState,
} from "./landingContent";

describe("landing content", () => {
  it("keeps the preview motion controllable", () => {
    expect(getPreviewMotionClass(false)).toContain("animate-[");
    expect(getPreviewMotionClass(true)).toContain("[animation-play-state:paused]");
  });

  it("communicates the three product promises from the assignment", () => {
    const copy = landingFeatureCards.map(({ title, description }) => `${title} ${description}`).join(" ");

    expect(copy).toMatch(/direct/i);
    expect(copy).toMatch(/group/i);
    expect(copy).toMatch(/real-time|realtime/i);
  });

  it("keeps incoming messages countable while reading older content", () => {
    const readingOlder: ReadingDemoState = { isReadingOlder: true, unreadCount: 0 };
    const withIncoming = getNextReadingDemoState(readingOlder, "receive");

    expect(withIncoming).toEqual({ isReadingOlder: true, unreadCount: 1 });
    expect(getReadingDemoAnnouncement(withIncoming)).toContain("1 new message");
    expect(getNextReadingDemoState(withIncoming, "jump")).toEqual({ isReadingOlder: false, unreadCount: 0 });
  });
});
