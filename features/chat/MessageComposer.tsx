"use client";

import { LoaderCircle, Send } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { getApiErrorMessage } from "../../lib/apiError";
import { canSubmitMessage, validateMessageText } from "./messageValidation";

type MessageComposerProps = {
  isSending: boolean;
  error: unknown;
  onSend: (text: string) => Promise<void>;
};

export function MessageComposer({ isSending, error, onSend }: MessageComposerProps) {
  const [draft, setDraft] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);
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
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void submit();
    }
  }

  const errorMessage = validationError ?? (error ? getApiErrorMessage(error, "Message could not be sent.") : null);
  const canSend = canSubmitMessage(draft, isSending);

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
            className="max-h-36 min-h-11 flex-1 resize-none bg-transparent px-3 py-2.5 text-sm leading-6 text-white outline-none placeholder:text-slate-600 disabled:cursor-wait disabled:opacity-60"
          />
          <button
            type="button"
            onClick={() => void submit()}
            disabled={!canSend}
            aria-label="Send message"
            className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-cyan-300 text-[#07111f] transition hover:bg-cyan-200 disabled:cursor-wait disabled:opacity-60 focus:outline-none focus:ring-4 focus:ring-cyan-300/20"
          >
            {isSending ? <LoaderCircle size={17} className="animate-spin" /> : <Send size={17} />}
          </button>
        </div>
        <div className="mt-2 flex min-h-4 items-center justify-between gap-3 px-1">
          <p
            id="message-composer-feedback"
            role={errorMessage ? "alert" : undefined}
            className={`text-[11px] ${errorMessage ? "text-rose-200" : "text-slate-600"}`}
          >
            {errorMessage ?? "Enter to send · Shift + Enter for a new line"}
          </p>
          <p className="hidden text-[11px] text-slate-600 sm:block">Messages are sent securely.</p>
        </div>
      </div>
    </div>
  );
}
