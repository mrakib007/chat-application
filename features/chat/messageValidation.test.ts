import { describe, expect, it } from "vitest";
import { canSubmitMessage, validateMessageText } from "./messageValidation";

describe("validateMessageText", () => {
  it("rejects empty and whitespace-only messages", () => {
    expect(validateMessageText("")).toBe("Write a message before sending.");
    expect(validateMessageText("   \n\t")).toBe("Write a message before sending.");
  });

  it("accepts meaningful text", () => {
    expect(validateMessageText("  Hello there  ")).toBeNull();
  });

  it("only enables submission for meaningful text when idle", () => {
    expect(canSubmitMessage("Hello there", false)).toBe(true);
    expect(canSubmitMessage("   ", false)).toBe(false);
    expect(canSubmitMessage("Hello there", true)).toBe(false);
  });
});
