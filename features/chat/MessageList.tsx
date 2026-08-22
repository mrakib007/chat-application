"use client";

import { ArrowDown, ArrowUp, LoaderCircle, RefreshCw } from "lucide-react";
import { Fragment, type CSSProperties, type UIEvent } from "react";
import type { Conversation, Message } from "../../types/domain";
import { getApiErrorMessage } from "../../lib/apiError";
import { MessageBubble } from "./MessageBubble";
import { formatMessageDate, isSameCalendarDay } from "./chatPresentation";
import { getChatColor, getChatTheme, type ChatAppearance } from "./chatAppearance";
import { shouldLoadOlderMessages } from "./messageScroll";

type MessageListProps = {
  messages: Message[];
  conversation: Conversation;
  currentUserId: string;
  scrollRef: React.RefObject<HTMLDivElement | null>;
  isLoading: boolean;
  isError: boolean;
  error: unknown;
  hasMore: boolean;
  isLoadingOlder: boolean;
  olderError: string | null;
  newMessageCount: number;
  liveAnnouncement: string;
  appearance: ChatAppearance;
  onRetry: () => void;
  onLoadOlder: () => void;
  onScroll: () => void;
  onJumpToLatest: () => void;
};

export function MessageList({
  messages,
  conversation,
  currentUserId,
  scrollRef,
  isLoading,
  isError,
  error,
  hasMore,
  isLoadingOlder,
  olderError,
  newMessageCount,
  liveAnnouncement,
  appearance,
  onRetry,
  onLoadOlder,
  onScroll,
  onJumpToLatest,
}: MessageListProps) {
  const newMessageLabel = `${newMessageCount} new message${newMessageCount === 1 ? "" : "s"}`;
  const theme = getChatTheme(appearance.themeId);
  const color = getChatColor(appearance.colorId);
  const depth = appearance.depth / 100;
  const topShade = (0.58 + depth * 0.24).toFixed(2);
  const bottomShade = (0.78 + depth * 0.18).toFixed(2);
  const messageListStyle = {
    backgroundImage: `radial-gradient(circle at 50% 0%, rgba(${color.rgb}, 0.08), transparent 38%), linear-gradient(180deg, rgba(7, 17, 31, ${topShade}), rgba(7, 17, 31, ${bottomShade})), url("${theme.imageUrl}")`,
    backgroundPosition: "center",
    backgroundSize: "cover",
  } satisfies CSSProperties;

  function handleScroll(event: UIEvent<HTMLDivElement>) {
    onScroll();

    if (
      shouldLoadOlderMessages(event.currentTarget, {
        hasMore,
        isLoading: isLoadingOlder,
      })
    ) {
      onLoadOlder();
    }
  }

  return (
    <div
      ref={scrollRef}
      onScroll={handleScroll}
      role="log"
      aria-label="Conversation messages"
      aria-live="off"
      aria-busy={isLoadingOlder}
      data-chat-theme={theme.id}
      data-chat-color={color.id}
      data-chat-depth={appearance.depth}
      className="relative min-h-0 flex-1 overscroll-contain overflow-y-auto bg-[#07111f] px-5 py-5 sm:px-8"
      style={messageListStyle}
    >
      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {liveAnnouncement}
      </p>
      {isLoading ? <MessageListSkeleton /> : null}

      {isError ? (
        <div className="grid min-h-full place-items-center py-12 text-center">
          <div className="max-w-xs rounded-2xl border border-rose-300/20 bg-rose-300/[0.06] p-5">
            <p className="text-sm font-semibold text-rose-100">Message history is unavailable.</p>
            <p className="mt-2 text-xs leading-5 text-rose-100/60">
              {getApiErrorMessage(error, "The conversation could not be loaded.")}
            </p>
            <button
              type="button"
              onClick={onRetry}
              className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-rose-100 hover:text-white focus:outline-none focus:ring-2 focus:ring-rose-200/40"
            >
              <RefreshCw size={13} />
              Try again
            </button>
          </div>
        </div>
      ) : null}

      {!isLoading && !isError && messages.length === 0 ? (
        <div className="grid min-h-full place-items-center py-12 text-center">
          <div className="max-w-xs">
            <p className="text-sm font-semibold text-white">No messages yet.</p>
            <p className="mt-2 text-xs leading-5 text-slate-400">Send the first note and make this conversation yours.</p>
          </div>
        </div>
      ) : null}

      {!isLoading && !isError && messages.length > 0 ? (
        <div className="mx-auto flex min-h-full w-full max-w-3xl flex-col">
          {hasMore ? (
            <div className="flex shrink-0 flex-col items-center gap-2 pb-4">
              {isLoadingOlder ? (
                <div role="status" aria-live="polite" className="inline-flex items-center gap-2 rounded-full border border-cyan-200/20 bg-cyan-300/[0.06] px-3 py-2 text-xs font-semibold text-cyan-100">
                  <LoaderCircle size={13} className="animate-spin" aria-hidden="true" />
                  Loading older messages...
                </div>
              ) : (
                <button
                  type="button"
                  onClick={onLoadOlder}
                  className="inline-flex items-center gap-2 rounded-full border border-white/10 px-3 py-2 text-xs font-semibold text-slate-400 transition hover:border-cyan-200/30 hover:text-cyan-100 focus:outline-none focus:ring-2 focus:ring-cyan-300/30"
                >
                  <ArrowUp size={13} />
                  Load older messages
                </button>
              )}
              {olderError ? <p role="alert" className="max-w-sm text-center text-[11px] text-amber-200/80">{olderError}</p> : null}
            </div>
          ) : olderError ? (
            <p className="shrink-0 pb-4 text-center text-[11px] text-amber-200/80">{olderError}</p>
          ) : null}

          <div className="flex min-h-0 flex-1 flex-col justify-end gap-4">
            {messages.map((message, index) => {
              const isOwnMessage = message.senderId === currentUserId;
              const sender = conversation.participants?.find(({ id }) => id === message.senderId) ?? conversation.participant;
              const previousMessage = messages[index - 1];
              const startsNewDay = !previousMessage || !isSameCalendarDay(previousMessage.createdAt, message.createdAt);
              return (
                <Fragment key={message.id}>
                  {startsNewDay ? (
                    <div className="flex items-center gap-3 py-2" role="separator" aria-label={formatMessageDate(message.createdAt)}>
                      <span className="h-px flex-1 bg-white/[0.08]" />
                      <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                        {formatMessageDate(message.createdAt)}
                      </span>
                      <span className="h-px flex-1 bg-white/[0.08]" />
                    </div>
                  ) : null}
                  <MessageBubble
                    message={message}
                    isOwnMessage={isOwnMessage}
                    senderName={isOwnMessage ? "You" : sender?.name ?? "Participant"}
                    accentColor={color.hex}
                  />
                </Fragment>
              );
            })}
          </div>
        </div>
      ) : null}

      {newMessageCount > 0 ? (
        <button
          type="button"
          onClick={onJumpToLatest}
          aria-label={`${newMessageLabel}. Jump to latest message`}
          className="sticky bottom-3 left-1/2 mt-4 inline-flex -translate-x-1/2 items-center gap-2 rounded-full border border-cyan-200/30 bg-[#0b1a2d] px-4 py-2 text-xs font-bold text-cyan-100 shadow-xl shadow-black/20 transition hover:border-cyan-200/60 focus:outline-none focus:ring-4 focus:ring-cyan-300/20"
        >
          <ArrowDown size={13} />
          {newMessageLabel}
        </button>
      ) : null}
    </div>
  );
}

function MessageListSkeleton() {
  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-5 py-12" aria-label="Loading message history">
      <div className="h-16 w-2/3 animate-pulse rounded-2xl bg-white/[0.06]" />
      <div className="ml-auto h-20 w-3/5 animate-pulse rounded-2xl bg-cyan-300/10" />
      <div className="h-14 w-1/2 animate-pulse rounded-2xl bg-white/[0.06]" />
    </div>
  );
}
