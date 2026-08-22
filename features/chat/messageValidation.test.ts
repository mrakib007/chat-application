import { describe, expect, it } from "vitest";
import { validateMessageText } from "./messageValidation";

describe("validateMessageText", () => {
  it("rejects empty and whitespace-only messages", () => {
    expect(validateMessageText("")).toBe("Write a message before sending.");
    expect(validateMessageText("   \n\t")).toBe("Write a message before sending.");
  });

  it("accepts meaningful text", () => {
    expect(validateMessageText("  Hello there  ")).toBeNull();
  });
});
