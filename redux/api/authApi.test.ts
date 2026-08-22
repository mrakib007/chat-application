import { describe, expect, it } from "vitest";
import {
  authApi,
  normalizeCurrentUserResponse,
  normalizeLoginResponse,
} from "./authApi";

describe("authApi", () => {
  it("registers the login and current-user handlers", () => {
    expect(authApi.endpoints.login).toBeDefined();
    expect(authApi.endpoints.currentUser).toBeDefined();
  });

  it("normalizes the login user identifier from _id to id", () => {
    expect(
      normalizeLoginResponse({
        token: "token-123",
        user: {
          _id: "mongo-user-1",
          name: "Ada Lovelace",
          phone: "+15551234567",
          createdAt: "2026-08-22T00:00:00.000Z",
        },
      }),
    ).toEqual({
      token: "token-123",
      user: {
        _id: "mongo-user-1",
        id: "mongo-user-1",
        name: "Ada Lovelace",
        phone: "+15551234567",
        createdAt: "2026-08-22T00:00:00.000Z",
      },
    });
  });

  it("normalizes the direct current-user response", () => {
    expect(
      normalizeCurrentUserResponse({
        _id: "mongo-user-1",
        name: "Ada Lovelace",
        phone: "+15551234567",
      }),
    ).toMatchObject({
      id: "mongo-user-1",
      name: "Ada Lovelace",
      phone: "+15551234567",
    });
  });
});
