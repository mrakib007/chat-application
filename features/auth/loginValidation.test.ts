import { describe, expect, it } from "vitest";
import { validateLoginForm } from "./loginValidation";

describe("validateLoginForm", () => {
  it("requires both phone number and name", () => {
    expect(validateLoginForm({ phone: "", name: "" })).toEqual({
      phone: "Enter a phone number.",
      name: "Enter your name.",
    });
  });

  it("rejects an invalid phone number", () => {
    expect(validateLoginForm({ phone: "abc", name: "Ada Lovelace" })).toEqual({
      phone: "Enter a valid phone number.",
    });
  });

  it("accepts a valid phone number and name", () => {
    expect(
      validateLoginForm({ phone: "+15551234567", name: "Ada Lovelace" }),
    ).toEqual({});
  });
});
