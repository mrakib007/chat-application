import { describe, expect, it } from "vitest";
import { resolveCacheTags } from "./cacheTags";

describe("resolveCacheTags", () => {
  it("uses the list tag when no tags are supplied", () => {
    expect(resolveCacheTags()).toEqual(["LIST_API"]);
  });

  it("preserves explicit cache tags", () => {
    expect(resolveCacheTags(["Users", { type: "User", id: "user-1" }])).toEqual([
      "Users",
      { type: "User", id: "user-1" },
    ]);
  });
});
