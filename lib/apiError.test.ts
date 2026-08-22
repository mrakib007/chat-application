import { describe, expect, it } from "vitest";
import { getApiErrorMessage } from "./apiError";

describe("getApiErrorMessage", () => {
  it("uses the backend error message when available", () => {
    expect(
      getApiErrorMessage({ data: { error: { message: "Invalid credentials" } } }),
    ).toBe("Invalid credentials");
  });

  it("uses the fallback for an unknown error shape", () => {
    expect(getApiErrorMessage(null)).toBe("Something went wrong. Please try again.");
  });
});
