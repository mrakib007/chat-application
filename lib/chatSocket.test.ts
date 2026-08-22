import { describe, expect, it } from "vitest";
import { resolveSocketOrigin } from "./chatSocket";

describe("resolveSocketOrigin", () => {
  it("prefers an explicit socket origin", () => {
    expect(
      resolveSocketOrigin({
        socketUrl: "https://socket.example.com/",
        apiUrl: "https://api.example.com/api",
      }),
    ).toBe("https://socket.example.com");
  });

  it("derives the host origin from the REST api URL", () => {
    expect(resolveSocketOrigin({ apiUrl: "https://api.example.com/api" })).toBe("https://api.example.com");
  });
});
