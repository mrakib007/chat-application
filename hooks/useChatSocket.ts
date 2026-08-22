"use client";

import { useEffect, useState } from "react";
import { normalizeConversationResponse, normalizeMessageResponse } from "../redux/api/chatApi";
import { useAppDispatch, useAppSelector } from "../redux/hooks";
import type { Message } from "../types/domain";
import { chatSocket } from "../lib/chatSocket";
import { syncConversationUpdate, syncIncomingMessage } from "../features/chat/chatCacheSync";

export type ChatConnectionStatus = "idle" | "connecting" | "connected" | "disconnected" | "error";

export function useChatSocket() {
  const dispatch = useAppDispatch();
  const { isHydrated, token } = useAppSelector((state) => state.auth);
  const [status, setStatus] = useState<ChatConnectionStatus>("idle");
  const [lastMessage, setLastMessage] = useState<Message | null>(null);

  useEffect(() => {
    if (!isHydrated || !token) {
      chatSocket.disconnect();
      return;
    }

    const removeConnectListener = chatSocket.on("connect", () => setStatus("connected"));
    const removeDisconnectListener = chatSocket.on("disconnect", () => setStatus("disconnected"));
    const removeErrorListener = chatSocket.on("connect_error", () => setStatus("error"));
    const removeMessageListener = chatSocket.on("message:new", (payload) => {
      try {
        const message = normalizeMessageResponse(unwrapPayload(payload, "message"));
        syncIncomingMessage(dispatch, message);
        setLastMessage(message);
      } catch {
        // Ignore malformed events; the next REST reconciliation remains authoritative.
      }
    });
    const removeConversationListener = chatSocket.on("conversation:updated", (payload) => {
      try {
        const conversation = normalizeConversationResponse(unwrapPayload(payload, "conversation"));
        syncConversationUpdate(dispatch, conversation);
      } catch {
        // Ignore malformed events; the conversation query can be refetched later.
      }
    });

    chatSocket.connect(token);

    return () => {
      removeConnectListener();
      removeDisconnectListener();
      removeErrorListener();
      removeMessageListener();
      removeConversationListener();
      chatSocket.disconnect();
    };
  }, [dispatch, isHydrated, token]);

  const connectionStatus = token && status === "idle" ? "connecting" : status;
  return { status: connectionStatus, lastMessage };
}

function unwrapPayload(payload: unknown, key: string): unknown {
  if (typeof payload === "object" && payload !== null && key in payload) {
    return (payload as Record<string, unknown>)[key];
  }

  return payload;
}
