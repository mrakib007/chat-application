"use client";

import { Pause, Play, Radio, Sparkles } from "lucide-react";
import { useState } from "react";
import { getPreviewMotionClass, previewMessages } from "./landingContent";

export function InteractiveChatPreview() {
  const [isPaused, setIsPaused] = useState(false);

  return (
    <div className="relay-hero-preview relative mx-auto min-w-0 w-full max-w-[38rem] pb-5">
      <div className="absolute -left-8 top-16 hidden h-24 w-24 rounded-full bg-cyan-300/20 blur-3xl sm:block" />
      <div className="absolute -right-8 bottom-10 h-32 w-32 rounded-full bg-fuchsia-400/10 blur-3xl" />

      <div className={`relative overflow-hidden rounded-[2rem] border border-white/15 bg-[var(--relay-panel)]/95 p-3 shadow-2xl shadow-black/40 ${getPreviewMotionClass(isPaused)}`}>
        <div className="overflow-hidden rounded-[1.4rem] border border-white/10 bg-[var(--relay-ink)]">
          <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-fuchsia-200 to-cyan-200 text-xs font-black text-[var(--relay-ink)]">MT</span>
              <div>
                <p className="text-sm font-semibold text-white">Monday things</p>
                <p className="mt-1 text-[11px] text-slate-500">3 people · just now</p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300/20 bg-emerald-300/[0.08] px-2.5 py-1.5 text-[10px] font-semibold text-emerald-200">
              <Radio size={11} />
              live
            </span>
          </div>

          <div className="relative min-h-[23rem] space-y-4 px-5 py-6 sm:px-8">
            <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-cyan-300/[0.06] to-transparent" />
            {previewMessages.map((message, index) => (
              <div
                key={message.text}
                className={`relative flex ${message.side === "right" ? "justify-end" : "justify-start"} motion-safe:animate-[relay-message-in_7s_ease-in-out_infinite]`}
                style={{ animationDelay: `${index * 900}ms` }}
              >
                <div className={`max-w-[82%] ${message.side === "right" ? "items-end" : "items-start"} flex flex-col`}>
                  <span className="mb-1 px-1 text-[10px] font-semibold text-cyan-200/60">{message.sender}</span>
                  <div className={`rounded-2xl px-4 py-3 text-sm leading-6 ${message.side === "right" ? "rounded-br-md bg-cyan-300 text-[var(--relay-ink)]" : "rounded-bl-md border border-white/10 bg-white/[0.07] text-slate-200"}`}>
                    {message.text}
                  </div>
                  <span className="mt-1 px-1 text-[10px] text-slate-600">10:{12 + index} AM</span>
                </div>
              </div>
            ))}
            <div className="flex items-center gap-2 pt-2 text-[11px] text-slate-500">
              <span className="flex gap-1 rounded-full border border-white/10 px-2.5 py-1.5">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-cyan-300" />
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-cyan-300 [animation-delay:150ms]" />
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-cyan-300 [animation-delay:300ms]" />
              </span>
              Maya is writing
            </div>
          </div>

          <div className="flex items-center gap-3 border-t border-white/10 p-3">
            <div className="h-11 flex-1 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-xs text-slate-600">Write a message...</div>
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-cyan-300 text-[#07111f]"><Sparkles size={16} /></span>
          </div>
        </div>
      </div>

      <button
        type="button"
        aria-pressed={isPaused}
        onClick={() => setIsPaused((paused) => !paused)}
        className="absolute bottom-0 right-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-[var(--relay-panel)] px-4 py-2.5 text-xs font-semibold text-slate-300 shadow-xl shadow-black/20 transition hover:border-cyan-200/40 hover:text-white focus:outline-none focus:ring-4 focus:ring-cyan-300/15"
      >
        {isPaused ? <Play size={13} /> : <Pause size={13} />}
        {isPaused ? "Play preview" : "Pause preview"}
      </button>
    </div>
  );
}
