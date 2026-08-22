import type { AuthSession } from "../types/auth";

const SESSION_KEY = "chat-application.session";

function canUseStorage() {
  return typeof window !== "undefined" && Boolean(window.sessionStorage);
}

export function readSession(): AuthSession | null {
  if (!canUseStorage()) {
    return null;
  }

  const raw = window.sessionStorage.getItem(SESSION_KEY);
  if (!raw) {
    return null;
  }

  try {
    const session = JSON.parse(raw) as AuthSession;
    return typeof session.token === "string" && session.token ? session : null;
  } catch {
    return null;
  }
}

export function writeSession(session: AuthSession) {
  if (canUseStorage()) {
    window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  }
}

export function clearSession() {
  if (canUseStorage()) {
    window.sessionStorage.removeItem(SESSION_KEY);
  }
}
