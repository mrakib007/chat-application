import { ArrowDownRight, ArrowUpRight, Check, MessageCircle, MoveRight, Users, Zap } from "lucide-react";
import Link from "next/link";
import { FeatureSection } from "./FeatureSection";
import { landingFeatureCards } from "./landingContent";
import { AttentionAwareDemo } from "./AttentionAwareDemo";
import { InteractiveChatPreview } from "./InteractiveChatPreview";
import { LandingNav } from "./LandingNav";

export default function LandingPage() {
  return (
    <main className="overflow-x-clip bg-[var(--relay-ink)] text-slate-100">
      <div className="relative isolate">
        <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_80%_14%,rgba(103,232,249,0.14),transparent_27%),radial-gradient(circle_at_10%_26%,rgba(244,114,182,0.1),transparent_22%)]" />
        <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[42rem] bg-[linear-gradient(180deg,rgba(7,17,31,0)_0%,#07111f_88%)]" />

        <LandingNav />

        <section className="relay-hero mx-auto grid min-w-0 max-w-7xl items-center gap-12 px-6 pb-20 pt-12 lg:grid-cols-[0.92fr_1.08fr] lg:gap-12 lg:px-10 lg:pb-24 lg:pt-16 xl:gap-16 xl:pb-28 xl:pt-20">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-200/20 bg-cyan-300/[0.06] px-3 py-1.5 text-xs font-semibold text-cyan-100">
              <span className="h-1.5 w-1.5 rounded-full bg-cyan-300 shadow-[0_0_12px_rgba(103,232,249,0.9)]" />
              A calmer way to stay close
            </div>
            <h1 className="relay-hero-title mt-7 max-w-2xl text-6xl font-semibold leading-[0.95] tracking-[-0.075em] text-white sm:text-8xl">
              Keep the signal.
              <span className="block text-cyan-200">Lose the scramble.</span>
            </h1>
            <p className="relay-hero-copy mt-7 max-w-xl text-lg leading-8 text-slate-400 sm:text-xl">
              Relay is a real-time chat space for the conversations that deserve your full attention—direct, group, and always in reach.
            </p>
            <div className="relay-hero-actions mt-9 flex flex-col gap-3 sm:flex-row">
              <Link href="/login" className="inline-flex h-14 items-center justify-center gap-2 rounded-2xl bg-cyan-300 px-6 text-sm font-bold text-[var(--relay-ink)] shadow-xl shadow-cyan-300/10 transition hover:-translate-y-0.5 hover:bg-cyan-200 focus:outline-none focus:ring-4 focus:ring-cyan-300/20">
                Start a conversation
                <MoveRight size={17} />
              </Link>
              <a href="#feel" className="inline-flex h-14 items-center justify-center gap-2 rounded-2xl border border-white/10 px-6 text-sm font-semibold text-slate-300 transition hover:border-white/25 hover:text-white focus:outline-none focus:ring-4 focus:ring-cyan-300/15">
                See how it feels
                <ArrowDownRight size={16} />
              </a>
            </div>
            <p className="relay-hero-session mt-4 text-sm text-slate-500">
              Already have a session?{" "}
              <Link href="/chat" className="font-semibold text-cyan-200 transition hover:text-cyan-100 focus:outline-none focus:ring-4 focus:ring-cyan-300/15">
                Open the workspace <ArrowUpRight className="ml-1 inline-block" size={14} />
              </Link>
            </p>
            <div className="relay-hero-benefits mt-10 flex flex-wrap items-center gap-x-5 gap-y-3 text-xs text-slate-500">
              <span className="inline-flex items-center gap-2"><Check size={14} className="text-lime-300" /> No separate sign-up</span>
              <span className="inline-flex items-center gap-2"><Check size={14} className="text-lime-300" /> Direct + group rooms</span>
              <span className="inline-flex items-center gap-2"><Check size={14} className="text-lime-300" /> Live by default</span>
            </div>
          </div>
          <InteractiveChatPreview />
        </section>

        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="grid border-y border-white/10 py-5 text-xs font-semibold uppercase tracking-[0.18em] text-slate-600 sm:grid-cols-3">
            <span className="border-white/10 py-3 sm:border-r sm:pl-2">One good room</span>
            <span className="border-white/10 py-3 sm:border-r sm:pl-8">Every important voice</span>
            <span className="py-3 sm:pl-8">No forced scroll</span>
          </div>
        </div>
      <section id="feel" className="mx-auto max-w-7xl scroll-mt-8 px-6 py-28 lg:px-10 lg:py-40">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-200/70">The feel</p>
          <h2 className="mt-4 text-4xl font-semibold tracking-[-0.06em] text-white sm:text-6xl">Less inbox. More room to be here.</h2>
          <p className="mt-5 text-lg leading-8 text-slate-400">Every choice in Relay is designed to make the next good conversation easier to find.</p>
        </div>
        <div className="mt-14 grid gap-4 lg:grid-cols-3">
          {landingFeatureCards.map((card) => (
            <article key={card.eyebrow} className="group relative overflow-hidden rounded-[1.7rem] border border-white/10 bg-white/[0.04] p-7 transition hover:-translate-y-1 hover:border-white/20 hover:bg-white/[0.06]">
              <span className={`absolute right-[-2rem] top-[-2rem] h-28 w-28 rounded-full blur-3xl ${card.accent === "cyan" ? "bg-cyan-300/20" : card.accent === "lime" ? "bg-lime-300/15" : "bg-fuchsia-300/15"}`} />
              <div className="relative">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">{card.eyebrow}</p>
                <h3 className="mt-16 max-w-xs text-2xl font-semibold tracking-[-0.04em] text-white">{card.title}</h3>
                <p className="mt-4 text-sm leading-7 text-slate-500">{card.description}</p>
                <span className="mt-8 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 text-slate-400 transition group-hover:border-cyan-200/30 group-hover:text-cyan-200">
                  {card.accent === "cyan" ? <MessageCircle size={17} /> : card.accent === "lime" ? <Users size={17} /> : <Zap size={17} />}
                </span>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section id="details" className="mx-auto max-w-7xl scroll-mt-8 px-6 py-24 lg:px-10 lg:py-32">
        <FeatureSection
          eyebrow="The detail / attention-aware scrolling"
          title="A new message should arrive. Your attention should not be hijacked."
          description="When you are at the bottom, Relay keeps the latest message in view. When you have gone back to read, it leaves your place alone and gives you a gentle way back."
        >
          <AttentionAwareDemo />
        </FeatureSection>
      </section>

      <section id="built-for" className="mx-auto max-w-7xl scroll-mt-8 px-6 py-24 lg:px-10 lg:py-32">
        <div className="relative overflow-hidden rounded-[2.5rem] border border-cyan-200/15 bg-[radial-gradient(circle_at_80%_20%,rgba(103,232,249,0.16),transparent_34%),var(--relay-panel)] px-7 py-14 sm:px-14 sm:py-20">
          <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full border border-cyan-200/10" />
          <div className="absolute -right-4 -top-8 h-40 w-40 rounded-full border border-cyan-200/10" />
          <div className="relative max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-200/70">Built for the moment between moments</p>
            <h2 className="mt-4 text-4xl font-semibold tracking-[-0.06em] text-white sm:text-6xl">Good conversations do not need more noise.</h2>
            <p className="mt-5 max-w-xl text-base leading-8 text-slate-400">Open a room, bring in the people who matter, and let Relay handle the distance.</p>
            <Link href="/login" className="mt-8 inline-flex h-14 items-center gap-2 rounded-2xl bg-cyan-300 px-5 text-sm font-bold text-[var(--relay-ink)] transition hover:bg-cyan-200 focus:outline-none focus:ring-4 focus:ring-cyan-300/20">
              Try Relay
              <MoveRight size={17} />
            </Link>
          </div>
        </div>
      </section>

      <footer className="mx-auto flex max-w-7xl flex-col gap-4 border-t border-white/10 px-6 py-8 text-xs text-slate-600 sm:flex-row sm:items-center sm:justify-between lg:px-10">
        <span>Relay / conversation, without the distance.</span>
        <span>Designed for attention. Built for real time.</span>
      </footer>
      </div>
    </main>
  );
}
