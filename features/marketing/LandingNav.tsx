"use client";

import { ArrowUpRight, MessageCircle } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

export function LandingNav() {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const updateScrollState = () => setIsScrolled(window.scrollY > 12);

    updateScrollState();
    window.addEventListener("scroll", updateScrollState, { passive: true });
    return () => window.removeEventListener("scroll", updateScrollState);
  }, []);

  return (
    <nav
      aria-label="Primary navigation"
      data-scrolled={isScrolled}
      className={`sticky top-0 z-50 border-b bg-[var(--relay-nav-surface)] backdrop-blur-xl transition-[border-color,box-shadow] duration-300 ${
        isScrolled ? "border-white/10 shadow-[0_12px_32px_rgba(0,0,0,0.18)]" : "border-transparent"
      }`}
    >
      <div className="mx-auto flex h-[var(--relay-nav-height)] max-w-7xl items-center justify-between px-6 lg:px-10">
        <Link href="/" className="group inline-flex items-center gap-3 rounded-xl focus:outline-none focus:ring-4 focus:ring-cyan-300/15">
          <span className="grid h-10 w-10 place-items-center rounded-2xl bg-cyan-300 text-[var(--relay-ink)] shadow-lg shadow-cyan-300/10 transition group-hover:rotate-[-6deg]">
            <MessageCircle size={20} strokeWidth={2.5} />
          </span>
          <span className="text-lg font-semibold tracking-[-0.03em] text-white">Relay</span>
        </Link>
        <div className="hidden items-center gap-8 text-sm text-slate-500 md:flex">
          <a href="#feel" className="rounded-md transition hover:text-white focus:outline-none focus:ring-4 focus:ring-cyan-300/15">The feel</a>
          <a href="#details" className="rounded-md transition hover:text-white focus:outline-none focus:ring-4 focus:ring-cyan-300/15">The detail</a>
          <a href="#built-for" className="rounded-md transition hover:text-white focus:outline-none focus:ring-4 focus:ring-cyan-300/15">Built for now</a>
        </div>
        <Link href="/login" className="inline-flex h-10 items-center gap-2 rounded-xl border border-white/15 px-4 text-sm font-semibold text-slate-200 transition hover:border-cyan-200/40 hover:text-white focus:outline-none focus:ring-4 focus:ring-cyan-300/15">
          Open Relay
          <ArrowUpRight size={15} />
        </Link>
      </div>
    </nav>
  );
}
