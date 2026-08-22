"use client";

import { RotateCcw } from "lucide-react";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="grid min-h-screen place-items-center bg-[#07111f] px-6 py-16 text-slate-100">
      <div className="w-full max-w-md rounded-[2rem] border border-white/10 bg-[#0b1a2d] p-8 text-center shadow-2xl shadow-black/30">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-cyan-300 text-[#07111f]">
          <RotateCcw size={24} />
        </span>
        <p className="mt-6 text-xs font-semibold uppercase tracking-[0.18em] text-cyan-200/70">Relay needs a reset</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-[-0.05em] text-white">That room hit a rough patch.</h1>
        <p className="mt-4 text-sm leading-6 text-slate-400">Try the page again. Your conversation data stays on the server.</p>
        <button
          type="button"
          onClick={reset}
          className="mt-7 inline-flex h-11 items-center gap-2 rounded-xl bg-cyan-300 px-4 text-sm font-bold text-[#07111f] transition hover:bg-cyan-200 focus:outline-none focus:ring-4 focus:ring-cyan-300/20"
        >
          <RotateCcw size={16} />
          Try again
        </button>
      </div>
    </main>
  );
}
