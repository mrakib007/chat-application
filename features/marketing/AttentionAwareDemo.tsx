"use client";

import { ArrowDown, BookOpen, Check, MessageCircle, Radio, RotateCcw } from "lucide-react";
import { useState } from "react";
import {
  getNextReadingDemoState,
  getReadingDemoAnnouncement,
  type ReadingDemoState,
} from "./landingContent";

const conversationMessages = [
  { sender: "Maya", text: "The first draft is feeling much clearer.", side: "left" as const },
  { sender: "You", text: "Good. Let’s keep the important parts close.", side: "right" as const },
  { sender: "Maya", text: "I’m going back through the launch notes now.", side: "left" as const },
];

const incomingMessage = "Found one more detail for the launch notes.";

export function AttentionAwareDemo() {
  const [demoState, setDemoState] = useState<ReadingDemoState>({
    isReadingOlder: false,
    unreadCount: 0,
  });
  const [hasIncomingMessage, setHasIncomingMessage] = useState(false);

  function startReadingEarlier() {
    setDemoState((state) => getNextReadingDemoState(state, "read-earlier"));
  }

  function simulateIncomingMessage() {
    setHasIncomingMessage(true);
    setDemoState((state) => getNextReadingDemoState(state, "receive"));
  }

  function jumpToLatest() {
    setDemoState((state) => getNextReadingDemoState(state, "jump"));
  }

  const unreadLabel = `${demoState.unreadCount} new message${demoState.unreadCount === 1 ? "" : "s"}`;

  return (
    <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-[var(--relay-panel)] p-4 shadow-2xl shadow-black/20">
      <div className="rounded-[1.5rem] border border-white/10 bg-[var(--relay-ink)]">
        <div className="flex items-center justify-between gap-4 border-b border-white/10 px-5 py-4 sm:px-7">
          <div className="flex min-w-0 items-center gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-fuchsia-200 to-cyan-200 text-xs font-black text-[var(--relay-ink)]">
              MT
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-white">Monday things</p>
              <p className="mt-1 flex items-center gap-1.5 text-[11px] text-slate-500">
                <Radio size={11} className="text-emerald-300" /> 3 people · live room
              </p>
            </div>
          </div>
          <span className={`shrink-0 rounded-full border px-3 py-1.5 text-[10px] font-semibold ${demoState.isReadingOlder ? "border-amber-200/20 bg-amber-200/[0.06] text-amber-100" : "border-emerald-300/20 bg-emerald-300/[0.06] text-emerald-200"}`}>
            {demoState.isReadingOlder ? "Reading earlier" : "At the latest"}
          </span>
        </div>

        <div className="relative h-[22rem] overflow-hidden px-5 py-6 sm:px-7" aria-label="Interactive attention-aware scrolling demo">
          <div className={`space-y-4 transition-transform motion-reduce:transition-none ${demoState.isReadingOlder ? "-translate-y-5" : "translate-y-0"}`}>
            {conversationMessages.map((message) => (
              <div key={message.text} className={`flex ${message.side === "right" ? "justify-end" : "justify-start"}`}>
                <div className={`flex max-w-[85%] flex-col ${message.side === "right" ? "items-end" : "items-start"}`}>
                  <span className="mb-1 px-1 text-[10px] font-semibold text-cyan-200/60">{message.sender}</span>
                  <div className={`rounded-2xl px-4 py-3 text-sm leading-6 ${message.side === "right" ? "rounded-br-md bg-cyan-300 text-[var(--relay-ink)]" : "rounded-bl-md border border-white/10 bg-white/[0.07] text-slate-200"}`}>
                    {message.text}
                  </div>
                </div>
              </div>
            ))}

            {hasIncomingMessage ? (
              <div className="flex justify-start">
                <div className="flex max-w-[85%] flex-col items-start">
                  <span className="mb-1 px-1 text-[10px] font-semibold text-cyan-200/60">Maya · just now</span>
                  <div className={`rounded-2xl rounded-bl-md border border-cyan-200/25 bg-cyan-300/[0.1] px-4 py-3 text-sm leading-6 text-cyan-50 transition motion-reduce:transition-none ${demoState.isReadingOlder ? "ring-2 ring-cyan-300/20" : ""}`}>
                    {incomingMessage}
                  </div>
                </div>
              </div>
            ) : null}
          </div>

          {demoState.unreadCount > 0 ? (
            <button
              type="button"
              onClick={jumpToLatest}
              aria-label={`${unreadLabel}. Jump to latest message`}
              className="absolute bottom-4 left-1/2 inline-flex -translate-x-1/2 items-center gap-2 rounded-full border border-cyan-200/30 bg-[var(--relay-panel)] px-4 py-2.5 text-xs font-bold text-cyan-100 shadow-xl shadow-black/20 transition hover:border-cyan-200/60 focus:outline-none focus:ring-4 focus:ring-cyan-300/20 motion-reduce:transition-none"
            >
              <ArrowDown size={13} />
              {unreadLabel} · jump to latest
            </button>
          ) : null}
        </div>

        <div className="flex flex-col gap-2 border-t border-white/10 p-3 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            onClick={startReadingEarlier}
            aria-pressed={demoState.isReadingOlder}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-white/10 px-3 text-xs font-semibold text-slate-300 transition hover:border-cyan-200/30 hover:text-white focus:outline-none focus:ring-4 focus:ring-cyan-300/15 motion-reduce:transition-none"
          >
            {demoState.isReadingOlder ? <Check size={14} className="text-cyan-200" /> : <BookOpen size={14} />}
            {demoState.isReadingOlder ? "Reading earlier" : "Read earlier"}
          </button>
          <button
            type="button"
            onClick={simulateIncomingMessage}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-cyan-300 px-3 text-xs font-bold text-[var(--relay-ink)] transition hover:bg-cyan-200 focus:outline-none focus:ring-4 focus:ring-cyan-300/20 motion-reduce:transition-none"
          >
            <MessageCircle size={14} />
            Simulate incoming message
          </button>
          {demoState.unreadCount === 0 && hasIncomingMessage ? (
            <button
              type="button"
              onClick={() => {
                setHasIncomingMessage(false);
                setDemoState({ isReadingOlder: false, unreadCount: 0 });
              }}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl px-3 text-xs font-semibold text-slate-500 transition hover:text-white focus:outline-none focus:ring-4 focus:ring-cyan-300/15 motion-reduce:transition-none"
            >
              <RotateCcw size={14} />
              Reset demo
            </button>
          ) : null}
        </div>
      </div>

      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {getReadingDemoAnnouncement(demoState)}
      </p>
    </div>
  );
}
