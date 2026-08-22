import { describe, expect, it } from "vitest";
import { commonApi } from "./commonApi";

describe("commonApi", () => {
  it("registers the reusable CRUD handlers", () => {
    expect(commonApi.endpoints.getApi).toBeDefined();
    expect(commonApi.endpoints.getApiWithId).toBeDefined();
    expect(commonApi.endpoints.postApi).toBeDefined();
    expect(commonApi.endpoints.postJsonApi).toBeDefined();
    expect(commonApi.endpoints.postFormDataApi).toBeDefined();
    expect(commonApi.endpoints.updateApi).toBeDefined();
    expect(commonApi.endpoints.updateJsonApi).toBeDefined();
    expect(commonApi.endpoints.updateFormDataApi).toBeDefined();
    expect(commonApi.endpoints.deleteApi).toBeDefined();
  });
});
