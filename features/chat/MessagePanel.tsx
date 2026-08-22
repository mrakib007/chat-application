"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getApiErrorMessage } from "../../lib/apiError";
import {
  useGetMessagesQuery,
  useLazyGetMessagesQuery,
  useSendMessageMutation,
} from "../../redux/api/chatApi";
import type { Conversation, Message } from "../../types/domain";
import { getChatColor, type ChatAppearance, type ChatEmoji } from "./chatAppearance";
import { MessageComposer } from "./MessageComposer";
import { MessageList } from "./MessageList";
import { preserveScrollAfterPrepend } from "./messageScroll";
import { useMessageScroll } from "./useMessageScroll";

const MESSAGE_PAGE_LIMIT = 30;
const EMPTY_MESSAGES: Message[] = [];

type MessagePanelProps = {
  conversation: Conversation;
  currentUserId: string;
  incomingMessage: Message | null;
  appearance: ChatAppearance;
  onAppearanceChange: (changes: Partial<ChatAppearance>) => void;
};

export function MessagePanel({ conversation, currentUserId, incomingMessage, appearance, onAppearanceChange }: MessagePanelProps) {
  const { data: page, isLoading, isFetching, isError, error, refetch } = useGetMessagesQuery({
    conversationId: conversation.id,
    limit: MESSAGE_PAGE_LIMIT,
  });
  const [fetchOlderMessages, olderState] = useLazyGetMessagesQuery();
  const [sendMessage, sendState] = useSendMessageMutation();
  const [olderMessages, setOlderMessages] = useState<Message[]>([]);
  const [olderError, setOlderError] = useState<string | null>(null);
  const [paginationExhausted, setPaginationExhausted] = useState(false);
  const [isLoadingOlderRequest, setIsLoadingOlderRequest] = useState(false);
  const [unreadMessageCount, setUnreadMessageCount] = useState(0);
  const lastProcessedIncomingIdRef = useRef<string | null>(null);
  const olderLoadInFlightRef = useRef(false);
  const previousScrollRef = useRef<{ height: number; top: number } | null>(null);

  const currentMessages = page?.messages ?? EMPTY_MESSAGES;
  const messages = useMemo(
    () => [...olderMessages, ...currentMessages.slice().reverse()],
    [currentMessages, olderMessages],
  );
  const { scrollRef, isAtBottom, scrollToLatest } = useMessageScroll({
    conversationKey: conversation.id,
    messageCount: messages.length,
    isLoading,
  });
  const hasMore = Boolean(page?.hasMore && !paginationExhausted);

  useEffect(() => {
    if (!incomingMessage || incomingMessage.conversationId !== conversation.id) return;
    if (incomingMessage.senderId === currentUserId) return;
    if (lastProcessedIncomingIdRef.current === incomingMessage.id) return;

    lastProcessedIncomingIdRef.current = incomingMessage.id;
    const timeoutId = window.setTimeout(() => {
      if (!isAtBottom()) setUnreadMessageCount((count) => count + 1);
    }, 0);
    return () => window.clearTimeout(timeoutId);
  }, [conversation.id, currentUserId, incomingMessage, isAtBottom]);

  const handleScroll = useCallback(() => {
    if (!isAtBottom()) return;

    setUnreadMessageCount(0);
  }, [isAtBottom]);

  async function handleLoadOlder() {
    if (
      !hasMore ||
      isLoading ||
      olderState.isFetching ||
      isLoadingOlderRequest ||
      olderLoadInFlightRef.current ||
      !currentMessages.length
    ) return;

    const element = scrollRef.current;
    previousScrollRef.current = element
      ? { height: element.scrollHeight, top: element.scrollTop }
      : null;
    setOlderError(null);

    const oldestKnownMessage = olderMessages[0] ?? currentMessages[currentMessages.length - 1];
    if (!oldestKnownMessage) return;

    olderLoadInFlightRef.current = true;
    setIsLoadingOlderRequest(true);

    try {
      const olderPage = await fetchOlderMessages({
        conversationId: conversation.id,
        limit: MESSAGE_PAGE_LIMIT,
        before: oldestKnownMessage.id,
      }).unwrap();
      const existingIds = new Set(messages.map(({ id }) => id));
      const newMessages = olderPage.messages
        .slice()
        .reverse()
        .filter(({ id }) => !existingIds.has(id));

      if (newMessages.length === 0) {
        setPaginationExhausted(true);
        setOlderError("The API did not return any older messages for this cursor.");
        return;
      }

      setOlderMessages((current) => [...newMessages, ...current]);
      if (!olderPage.hasMore) setPaginationExhausted(true);
      requestAnimationFrame(() => {
        const latestElement = scrollRef.current;
        const previous = previousScrollRef.current;
        if (latestElement && previous) {
          preserveScrollAfterPrepend(latestElement, previous.height, previous.top);
        }
      });
    } catch (loadError) {
      setOlderError(getApiErrorMessage(loadError, "Older messages could not be loaded."));
    } finally {
      olderLoadInFlightRef.current = false;
      setIsLoadingOlderRequest(false);
    }
  }

  async function handleSend(text: string) {
    await sendMessage({
      conversationId: conversation.id,
      text,
    }).unwrap();

    // Sending is an explicit request to continue at the newest point, even
    // when the user had scrolled back through older history first.
    scrollToLatest("auto");
  }

  const liveAnnouncement = incomingMessage && incomingMessage.conversationId === conversation.id && incomingMessage.senderId !== currentUserId
    ? `New message from ${getMessageSenderName(conversation, incomingMessage.senderId)}${incomingMessage.text.trim() ? `: ${incomingMessage.text.trim()}` : ""}`
    : "";

  const newMessageCount = unreadMessageCount;

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="relative flex min-h-0 flex-1 flex-col">
        <MessageList
          messages={messages}
          conversation={conversation}
          currentUserId={currentUserId}
          scrollRef={scrollRef}
          isLoading={isLoading}
          isError={isError}
          error={error}
          hasMore={hasMore}
          isLoadingOlder={isLoadingOlderRequest || olderState.isFetching || olderState.isLoading || (isFetching && !isLoading)}
          olderError={olderError}
          newMessageCount={newMessageCount}
          liveAnnouncement={liveAnnouncement}
          appearance={appearance}
          onRetry={() => void refetch()}
          onLoadOlder={() => void handleLoadOlder()}
          onScroll={handleScroll}
          onJumpToLatest={() => {
            setUnreadMessageCount(0);
            scrollToLatest("smooth");
          }}
        />
      </div>
      <MessageComposer
        isSending={sendState.isLoading}
        error={sendState.error}
        onSend={handleSend}
        quickEmoji={appearance.emoji}
        accentColor={getChatColor(appearance.colorId).hex}
        onQuickEmojiChange={(emoji: ChatEmoji) => onAppearanceChange({ emoji })}
      />
    </div>
  );
}

function getMessageSenderName(conversation: Conversation, senderId: string): string {
  return (
    conversation.participants?.find(({ id }) => id === senderId)?.name ??
    (conversation.participant?.id === senderId ? conversation.participant.name : undefined) ??
    "Participant"
  );
}
