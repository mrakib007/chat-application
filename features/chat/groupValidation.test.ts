import { describe, expect, it } from "vitest";
import { validateGroupForm } from "./groupValidation";

describe("validateGroupForm", () => {
  it("requires a group name and two additional participants", () => {
    expect(validateGroupForm("", [])).toEqual({
      name: "Give your group a name.",
      participants: "Choose at least two other people.",
    });
  });

  it("accepts a valid group", () => {
    expect(validateGroupForm("Project Team", ["user-2", "user-3"])).toEqual({});
  });

  it("deduplicates participant ids before validating", () => {
    expect(validateGroupForm("Project Team", ["user-2", "user-2"])).toEqual({
      participants: "Choose at least two other people.",
    });
  });
});
