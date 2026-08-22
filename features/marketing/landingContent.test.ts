import { describe, expect, it } from "vitest";
import { getPreviewMotionClass, landingFeatureCards } from "./landingContent";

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
});
