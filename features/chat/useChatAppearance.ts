"use client";

import { useCallback, useSyncExternalStore } from "react";
import {
  DEFAULT_CHAT_APPEARANCE,
  getChatAppearanceStorageKey,
  normalizeChatAppearance,
  readChatAppearance,
  writeChatAppearance,
  type ChatAppearance,
} from "./chatAppearance";

const subscribeToHydration = () => () => undefined;
const getClientHydrationSnapshot = () => true;
const getServerHydrationSnapshot = () => false;

const appearanceCache = new Map<string, ChatAppearance>();
const appearanceListeners = new Map<string, Set<() => void>>();

export function useChatAppearance(conversationId: string | null) {
  const subscribe = useCallback(
    (listener: () => void) => subscribeToAppearance(conversationId, listener),
    [conversationId],
  );
  const getSnapshot = useCallback(
    () => getCachedAppearance(conversationId),
    [conversationId],
  );
  const isHydrated = useSyncExternalStore(
    subscribeToHydration,
    getClientHydrationSnapshot,
    getServerHydrationSnapshot,
  );
  const appearance = useSyncExternalStore(subscribe, getSnapshot, () => DEFAULT_CHAT_APPEARANCE);

  function updateAppearance(changes: Partial<ChatAppearance>) {
    if (!conversationId) return;

    const nextAppearance = normalizeChatAppearance({
      ...getCachedAppearance(conversationId),
      ...changes,
    });
    appearanceCache.set(conversationId, nextAppearance);
    writeChatAppearance(conversationId, nextAppearance, getStorage());
    appearanceListeners.get(conversationId)?.forEach((listener) => listener());
  }

  return { appearance, isHydrated, updateAppearance };
}

function getCachedAppearance(conversationId: string | null): ChatAppearance {
  if (!conversationId) return DEFAULT_CHAT_APPEARANCE;

  const cachedAppearance = appearanceCache.get(conversationId);
  if (cachedAppearance) return cachedAppearance;

  const appearance = readChatAppearance(conversationId, getStorage());
  appearanceCache.set(conversationId, appearance);
  return appearance;
}

function subscribeToAppearance(conversationId: string | null, listener: () => void): () => void {
  if (!conversationId) return () => undefined;

  const listeners = appearanceListeners.get(conversationId) ?? new Set<() => void>();
  listeners.add(listener);
  appearanceListeners.set(conversationId, listeners);

  const handleStorage = (event: StorageEvent) => {
    if (event.key !== getChatAppearanceStorageKey(conversationId)) return;

    appearanceCache.delete(conversationId);
    listener();
  };
  window.addEventListener("storage", handleStorage);

  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) appearanceListeners.delete(conversationId);
    window.removeEventListener("storage", handleStorage);
  };
}

function getStorage(): Storage | null {
  if (typeof window === "undefined") return null;

  try {
    return window.localStorage;
  } catch {
    return null;
  }
}
