"use client";

import { Check, X } from "lucide-react";
import { useEffect, useRef } from "react";
import {
  CHAT_COLORS,
  CHAT_EMOJI_OPTIONS,
  CHAT_THEMES,
  getChatColor,
  type ChatAppearance,
  type ChatColorId,
  type ChatEmoji,
  type ChatThemeId,
} from "./chatAppearance";

type ChatAppearancePanelProps = {
  open: boolean;
  appearance: ChatAppearance;
  returnFocusRef: React.RefObject<HTMLButtonElement | null>;
  onChange: (changes: Partial<ChatAppearance>) => void;
  onClose: () => void;
};

export function ChatAppearancePanel({
  open,
  appearance,
  returnFocusRef,
  onChange,
  onClose,
}: ChatAppearancePanelProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (open) {
      wasOpenRef.current = true;
      closeButtonRef.current?.focus();
      return;
    }

    if (wasOpenRef.current) {
      wasOpenRef.current = false;
      returnFocusRef.current?.focus();
    }
  }, [open, returnFocusRef]);

  useEffect(() => {
    if (!open) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose, open]);

  if (!open) return null;

  const activeColor = getChatColor(appearance.colorId);

  return (
    <div className="fixed inset-0 z-50" data-chat-appearance-panel>
      <button
        type="button"
        aria-label="Dismiss appearance settings"
        onClick={onClose}
        className="absolute inset-0 bg-[#020914]/70 backdrop-blur-[2px]"
      />
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="chat-appearance-title"
        className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col border-l border-white/10 bg-[#07111f]/95 text-slate-100 shadow-2xl shadow-black/40 backdrop-blur-2xl sm:right-4 sm:top-4 sm:h-[calc(100%-2rem)] sm:max-h-[760px] sm:rounded-3xl sm:border"
      >
        <header className="flex shrink-0 items-center justify-between border-b border-white/10 px-5 py-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-cyan-200/70">Thread settings</p>
            <h2 id="chat-appearance-title" className="mt-1 text-lg font-semibold text-white">Chat appearance</h2>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close chat appearance"
            className="grid h-10 w-10 place-items-center rounded-xl text-slate-400 transition hover:bg-white/[0.06] hover:text-white focus:outline-none focus:ring-2 focus:ring-cyan-300/40"
          >
            <X size={18} />
          </button>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5">
          <section aria-labelledby="wallpaper-title">
            <div className="flex items-end justify-between gap-4">
              <div>
                <h3 id="wallpaper-title" className="text-sm font-semibold text-white">Wallpaper</h3>
                <p className="mt-1 text-xs leading-5 text-slate-400">Five calm scenes, saved for this conversation.</p>
              </div>
              <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[10px] font-semibold text-slate-400">5 themes</span>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              {CHAT_THEMES.map((theme) => {
                const isSelected = theme.id === appearance.themeId;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    aria-label={`${theme.name}${isSelected ? ", selected" : ""}`}
                    aria-pressed={isSelected}
                    onClick={() => onChange({ themeId: theme.id as ChatThemeId })}
                    className={`group relative min-h-28 overflow-hidden rounded-2xl border text-left transition focus:outline-none focus:ring-2 focus:ring-cyan-300/50 ${isSelected ? "border-cyan-200/80 ring-2 ring-cyan-300/20" : "border-white/10 hover:border-white/30"}`}
                  >
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 bg-cover bg-center transition duration-500 group-hover:scale-105"
                      style={{ backgroundImage: `url("${theme.imageUrl}")` }}
                    />
                    <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#020914]/95 via-[#020914]/30 to-transparent" />
                    <span className="relative flex h-full min-h-28 flex-col justify-end p-3">
                      <span className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-white">{theme.name}</span>
                        {isSelected ? <Check size={16} className="text-cyan-200" aria-hidden="true" /> : null}
                      </span>
                      <span className="mt-0.5 text-[10px] text-white/65">{theme.description}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          <section aria-labelledby="accent-title" className="mt-7 border-t border-white/10 pt-6">
            <div>
              <h3 id="accent-title" className="text-sm font-semibold text-white">Chat color</h3>
              <p className="mt-1 text-xs leading-5 text-slate-400">Tint bubbles and controls without changing the conversation.</p>
            </div>
            <div className="mt-4 flex flex-wrap gap-3">
              {CHAT_COLORS.map((color) => {
                const isSelected = color.id === appearance.colorId;
                return (
                  <button
                    key={color.id}
                    type="button"
                    aria-label={`${color.name}${isSelected ? ", selected" : ""}`}
                    aria-pressed={isSelected}
                    onClick={() => onChange({ colorId: color.id as ChatColorId })}
                    className={`grid h-10 w-10 place-items-center rounded-full border transition focus:outline-none focus:ring-2 focus:ring-cyan-300/50 ${isSelected ? "border-white ring-2 ring-white/20" : "border-white/10 hover:border-white/50"}`}
                  >
                    <span className="grid h-7 w-7 place-items-center rounded-full" style={{ backgroundColor: color.hex }}>
                      {isSelected ? <Check size={15} className="text-[#07111f]" strokeWidth={3} aria-hidden="true" /> : null}
                    </span>
                  </button>
                );
              })}
            </div>

            <label htmlFor="wallpaper-depth" className="mt-6 flex items-center justify-between gap-4 text-xs font-semibold text-slate-300">
              <span>Wallpaper depth</span>
              <span className="tabular-nums text-slate-400">{appearance.depth}%</span>
            </label>
            <input
              id="wallpaper-depth"
              type="range"
              min="0"
              max="100"
              step="1"
              value={appearance.depth}
              onChange={(event) => onChange({ depth: Number(event.target.value) })}
              aria-label="Wallpaper depth"
              className="mt-3 h-2 w-full cursor-pointer accent-cyan-300"
              style={{ accentColor: activeColor.hex }}
            />
            <div className="mt-2 flex justify-between text-[10px] text-slate-500">
              <span>Light</span>
              <span>Deep</span>
            </div>
          </section>

          <section aria-labelledby="emoji-title" className="mt-7 border-t border-white/10 pt-6">
            <div>
              <h3 id="emoji-title" className="text-sm font-semibold text-white">Quick emoji</h3>
              <p className="mt-1 text-xs leading-5 text-slate-400">Choose the shortcut that appears beside your composer.</p>
            </div>
            <div className="mt-4 grid grid-cols-8 gap-2">
              {CHAT_EMOJI_OPTIONS.map((emoji) => {
                const isSelected = emoji === appearance.emoji;
                return (
                  <button
                    key={emoji}
                    type="button"
                    aria-label={`${emoji}${isSelected ? ", selected" : ""}`}
                    aria-pressed={isSelected}
                    onClick={() => onChange({ emoji: emoji as ChatEmoji })}
                    className={`grid aspect-square place-items-center rounded-xl border text-lg transition hover:bg-white/[0.08] focus:outline-none focus:ring-2 focus:ring-cyan-300/50 ${isSelected ? "border-cyan-200/60 bg-cyan-300/10" : "border-white/10 bg-white/[0.03]"}`}
                  >
                    {emoji}
                  </button>
                );
              })}
            </div>
          </section>

          <p className="mt-7 rounded-2xl border border-white/10 bg-white/[0.03] p-3 text-[11px] leading-5 text-slate-400">
            Appearance preferences stay in this browser and are stored separately for each conversation.
          </p>
        </div>
      </section>
    </div>
  );
}
