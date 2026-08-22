import { describe, expect, it } from "vitest";
import authReducer, {
  clearAuth,
  hydrateAuth,
  setAuthSession,
} from "./authSlice";

const session = {
  token: "token-123",
  user: {
    id: "user-1",
    name: "Ada Lovelace",
    phone: "+15551234567",
  },
};

describe("authSlice", () => {
  it("stores a logged-in session and marks auth as hydrated", () => {
    const state = authReducer(undefined, setAuthSession(session));

    expect(state).toEqual({
      token: session.token,
      user: session.user,
      isAuthenticated: true,
      isHydrated: true,
    });
  });

  it("hydrates a stored session", () => {
    const state = authReducer(undefined, hydrateAuth(session));

    expect(state.token).toBe(session.token);
    expect(state.isAuthenticated).toBe(true);
    expect(state.isHydrated).toBe(true);
  });

  it("clears the session without resetting hydration", () => {
    const loggedIn = authReducer(undefined, setAuthSession(session));
    const state = authReducer(loggedIn, clearAuth());

    expect(state).toEqual({
      token: null,
      user: null,
      isAuthenticated: false,
      isHydrated: true,
    });
  });
});
