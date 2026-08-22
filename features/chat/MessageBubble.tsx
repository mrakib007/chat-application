"use client";

import type { Message } from "../../types/domain";
import { formatMessageDateTime } from "./chatPresentation";

type MessageBubbleProps = {
  message: Message;
  isOwnMessage: boolean;
  senderName: string;
  accentColor: string;
};

export function MessageBubble({ message, isOwnMessage, senderName, accentColor }: MessageBubbleProps) {
  return (
    <article className={`flex ${isOwnMessage ? "justify-end" : "justify-start"}`}>
      <div className={`max-w-[min(82%,34rem)] ${isOwnMessage ? "items-end" : "items-start"} flex flex-col`}>
        {!isOwnMessage ? <p className="mb-1 px-1 text-[11px] font-semibold text-cyan-200/70">{senderName}</p> : null}
        <div
          className={`rounded-2xl px-4 py-3 text-sm leading-6 shadow-sm ${
            isOwnMessage
              ? "rounded-br-md bg-cyan-300 text-[#07111f]"
              : "rounded-bl-md border border-white/10 bg-white/[0.06] text-slate-200"
          }`}
          style={isOwnMessage ? { backgroundColor: accentColor } : undefined}
        >
          <p className="whitespace-pre-wrap break-words">{message.text}</p>
        </div>
        <time
          dateTime={message.createdAt}
          aria-label={formatMessageDateTime(message.createdAt)}
          title={formatMessageDateTime(message.createdAt)}
          className={`mt-1 px-1 text-[10px] text-slate-500 ${isOwnMessage ? "text-right" : "text-left"}`}
        >
          {formatMessageTime(message.createdAt)}
        </time>
      </div>
    </article>
  );
}

function formatMessageTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  return new Intl.DateTimeFormat(undefined, {
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}
