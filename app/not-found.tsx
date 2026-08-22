import { ArrowLeft, MessageCircle } from "lucide-react";
import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center bg-[#07111f] px-6 py-16 text-slate-100">
      <div className="w-full max-w-md text-center">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-[1.4rem] bg-cyan-300 text-[#07111f] shadow-xl shadow-cyan-300/10">
          <MessageCircle size={28} />
        </span>
        <p className="mt-7 text-xs font-semibold uppercase tracking-[0.2em] text-cyan-200/70">404 / signal lost</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-[-0.06em] text-white">This room does not exist.</h1>
        <p className="mx-auto mt-4 max-w-sm text-sm leading-6 text-slate-400">The page may have moved, or the conversation was never opened.</p>
        <Link
          href="/"
          className="mt-7 inline-flex h-11 items-center gap-2 rounded-xl border border-white/15 px-4 text-sm font-semibold text-slate-200 transition hover:border-cyan-200/40 hover:text-white focus:outline-none focus:ring-4 focus:ring-cyan-300/20"
        >
          <ArrowLeft size={16} />
          Back to Relay
        </Link>
      </div>
    </main>
  );
}
