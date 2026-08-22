import type { ReactNode } from "react";

type FeatureSectionProps = {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
  reversed?: boolean;
};

export function FeatureSection({ eyebrow, title, description, children, reversed = false }: FeatureSectionProps) {
  return (
    <section className={`grid items-center gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20 ${reversed ? "lg:grid-cols-[1.1fr_0.9fr]" : ""}`}>
      <div className={reversed ? "lg:order-2" : ""}>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-200/70">{eyebrow}</p>
        <h2 className="mt-4 max-w-xl text-4xl font-semibold tracking-[-0.055em] text-white sm:text-5xl">{title}</h2>
        <p className="mt-5 max-w-lg text-base leading-8 text-slate-400">{description}</p>
      </div>
      <div className={reversed ? "lg:order-1" : ""}>{children}</div>
    </section>
  );
}
