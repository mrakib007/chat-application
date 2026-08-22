"use client";

import { LoaderCircle, Send, Smile } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { getApiErrorMessage } from "../../lib/apiError";
import { CHAT_EMOJI_OPTIONS, type ChatEmoji } from "./chatAppearance";
import { canSubmitMessage, validateMessageText } from "./messageValidation";

type MessageComposerProps = {
  isSending: boolean;
  error: unknown;
  onSend: (text: string) => Promise<void>;
  quickEmoji: ChatEmoji;
  accentColor: string;
  onQuickEmojiChange: (emoji: ChatEmoji) => void;
};

export function MessageComposer({ isSending, error, onSend, quickEmoji, accentColor, onQuickEmojiChange }: MessageComposerProps) {
  const [draft, setDraft] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);
  const [emojiPickerOpen, setEmojiPickerOpen] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const maxHeight = 144;
    textarea.style.height = "auto";
    textarea.style.height = `${Math.min(textarea.scrollHeight, maxHeight)}px`;
    textarea.style.overflowY = textarea.scrollHeight > maxHeight ? "auto" : "hidden";
  }, [draft]);

  async function submit() {
    const messageError = validateMessageText(draft);
    setValidationError(messageError);
    if (messageError || isSending) return;

    try {
      await onSend(draft.trim());
      setDraft("");
    } catch {
      // The mutation error is rendered below and the draft remains recoverable.
    }
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Escape" && emojiPickerOpen) {
      event.preventDefault();
      setEmojiPickerOpen(false);
      return;
    }

    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void submit();
    }
  }

  const errorMessage = validationError ?? (error ? getApiErrorMessage(error, "Message could not be sent.") : null);
  const canSend = canSubmitMessage(draft, isSending);

  async function sendEmoji(emoji: ChatEmoji) {
    if (isSending) return;

    setValidationError(null);
    setEmojiPickerOpen(false);

    try {
      await onSend(emoji);
      setDraft("");
    } catch {
      setDraft(emoji);
      requestAnimationFrame(() => textareaRef.current?.focus());
    }
  }

  function insertEmoji(emoji: ChatEmoji) {
    if (!draft.trim()) {
      void sendEmoji(emoji);
      return;
    }

    const textarea = textareaRef.current;
    const selectionStart = textarea?.selectionStart ?? draft.length;
    const selectionEnd = textarea?.selectionEnd ?? selectionStart;
    const prefix = draft.slice(0, selectionStart);
    const separator = prefix && !/\s$/.test(prefix) ? " " : "";
    const nextDraft = `${prefix}${separator}${emoji}${draft.slice(selectionEnd)}`;
    const nextCaretPosition = selectionStart + separator.length + emoji.length;

    setDraft(nextDraft);
    onQuickEmojiChange(emoji);
    setEmojiPickerOpen(false);
    requestAnimationFrame(() => {
      const nextTextarea = textareaRef.current;
      if (!nextTextarea) return;

      nextTextarea.focus();
      nextTextarea.setSelectionRange(nextCaretPosition, nextCaretPosition);
    });
  }

  return (
    <div className="shrink-0 border-t border-white/10 bg-[#081628]/95 px-4 py-3 backdrop-blur-xl sm:px-8 sm:py-4">
      <div className="mx-auto max-w-3xl">
        <div className="flex items-end gap-3 rounded-2xl border border-white/10 bg-[#07111f] p-2 transition focus-within:border-cyan-200/40 focus-within:ring-4 focus-within:ring-cyan-300/10">
          <label htmlFor="message-composer" className="sr-only">
            Write a message
          </label>
          <textarea
            id="message-composer"
            ref={textareaRef}
            value={draft}
            onChange={(event) => {
              setDraft(event.target.value);
              if (validationError) setValidationError(null);
            }}
            onKeyDown={handleKeyDown}
            placeholder="Write a message..."
            rows={1}
            disabled={isSending}
            aria-invalid={Boolean(errorMessage)}
            aria-describedby="message-composer-feedback"
            className="max-h-36 min-h-11 flex-1 resize-none bg-transparent px-3 py-2.5 text-sm leading-6 text-white outline-none placeholder:text-slate-500 disabled:cursor-wait disabled:opacity-60"
          />
          <div className="flex shrink-0 items-end gap-1">
            <button
              type="button"
              onClick={() => {
                if (draft.trim()) {
                  insertEmoji(quickEmoji);
                } else {
                  void sendEmoji(quickEmoji);
                }
              }}
              disabled={isSending}
              aria-label={`Send ${quickEmoji} emoji`}
              className="grid h-11 w-11 place-items-center rounded-xl text-lg text-slate-400 transition hover:bg-white/[0.06] hover:text-white focus:outline-none focus:ring-4 focus:ring-cyan-300/20 disabled:cursor-wait disabled:opacity-60"
            >
              {quickEmoji}
            </button>
            <div className="relative">
              <button
                type="button"
                onClick={() => setEmojiPickerOpen((open) => !open)}
                aria-label="Insert emoji"
                aria-haspopup="menu"
                aria-expanded={emojiPickerOpen}
                className="grid h-11 w-11 place-items-center rounded-xl text-lg text-slate-400 transition hover:bg-white/[0.06] hover:text-white focus:outline-none focus:ring-4 focus:ring-cyan-300/20"
              >
                <Smile size={18} aria-hidden="true" />
              </button>
              {emojiPickerOpen ? (
                <div
                  role="menu"
                  aria-label="Emoji picker"
                  className="absolute bottom-[calc(100%+0.75rem)] right-0 z-20 grid w-52 grid-cols-4 gap-1.5 rounded-2xl border border-white/10 bg-[#0b1a2d]/95 p-2 shadow-2xl shadow-black/40 backdrop-blur-xl"
                >
                  {CHAT_EMOJI_OPTIONS.map((emoji) => (
                    <button
                      key={emoji}
                      type="button"
                      role="menuitem"
                      aria-label={emoji}
                      onClick={() => insertEmoji(emoji)}
                      className="grid h-10 place-items-center rounded-xl text-lg transition hover:bg-white/[0.08] focus:outline-none focus:ring-2 focus:ring-cyan-300/40"
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
          </div>
          <button
            type="button"
            onClick={() => void submit()}
            disabled={!canSend}
            aria-label="Send message"
            className="grid h-11 w-11 shrink-0 place-items-center rounded-xl text-[#07111f] transition hover:brightness-110 disabled:cursor-wait disabled:opacity-60 focus:outline-none focus:ring-4 focus:ring-cyan-300/20"
            style={{ backgroundColor: accentColor }}
          >
            {isSending ? <LoaderCircle size={17} className="animate-spin" /> : <Send size={17} />}
          </button>
        </div>
        <div className="mt-2 flex min-h-4 items-center justify-between gap-3 px-1">
          <p
            id="message-composer-feedback"
            role={errorMessage ? "alert" : undefined}
            className={`text-[11px] ${errorMessage ? "text-rose-200" : "text-slate-500"}`}
          >
            {errorMessage ?? "Enter to send · Shift + Enter for a new line"}
          </p>
          <p className="hidden text-[11px] text-slate-500 sm:block">Messages are sent securely.</p>
        </div>
      </div>
    </div>
  );
}
