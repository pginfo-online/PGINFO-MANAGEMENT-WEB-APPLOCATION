"use client";

import Link from "next/link";
import { ArrowRight, BarChart3, BellRing, Building2, UserPlus } from "lucide-react";
import { Reveal, TornDivider } from "./MotionPrimitives";
import { WORKFLOW_STEPS } from "./landingData";

interface HowItWorksSectionProps {
  onOpenDemo: () => void;
}

const STEP_ICONS = [Building2, UserPlus, BellRing, BarChart3];

export default function HowItWorksSection({ onOpenDemo }: HowItWorksSectionProps) {
  return (
    <section
      id="how-it-works"
      className="lp-surface-plum relative scroll-mt-20 overflow-hidden pt-20 pb-24 sm:pt-24 sm:pb-28"
    >
      <div aria-hidden="true" className="lp-blockprint pointer-events-none absolute inset-0" />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal className="text-center">
          <div className="inline-flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.16em] text-[#f4e7f3]">
            <span lang="hi" className="lp-font-deva text-base font-bold normal-case text-[#fbbf24]">
              शुरुआत
            </span>
            <span aria-hidden="true">·</span>
            <span>How It Works</span>
          </div>

          <h2 className="lp-font-display mt-3 text-4xl font-extrabold uppercase leading-[0.94] tracking-tight text-white sm:text-5xl">
            Start in{" "}
            <span className="bg-gradient-to-r from-[#fbbf24] to-[#fde68a] bg-clip-text text-transparent">
              4 easy steps.
            </span>
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-[#f4e7f3]/90 sm:text-base">
            Zero steep learning curve—get your entire PG, hostel, or co-living property live in minutes.
          </p>
        </Reveal>

        {/* 4-column dotted divider grid matching reference ref-7 */}
        <Reveal delay={0.12} className="mt-12 border-y border-dashed border-white/25">
          <div className="grid grid-cols-1 divide-y divide-dashed divide-white/25 sm:grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-y-0">
            {WORKFLOW_STEPS.map((step, idx) => {
              const Icon = STEP_ICONS[idx] ?? Building2;
              return (
                <div key={step.step} className="flex flex-col p-6 sm:p-7">
                  <div className="flex items-center gap-4">
                    <span
                      lang="hi"
                      className="lp-font-deva text-4xl font-bold leading-none text-[#fbbf24]"
                    >
                      {step.numeral}
                    </span>
                    <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-white/25 bg-white/12 text-[#fcf9fc] shadow-inner backdrop-blur-sm">
                      <Icon className="h-6 w-6 text-[#fbbf24]" aria-hidden="true" />
                    </span>
                  </div>

                  <p className="mt-5 text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#e6d2e5]">
                    {step.step}
                  </p>
                  <h3 className="lp-font-display mt-1 text-lg font-extrabold uppercase leading-snug text-white">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#f4e7f3]/85">
                    {step.description}
                  </p>
                </div>
              );
            })}
          </div>
        </Reveal>

        <Reveal delay={0.16} className="mt-10 flex flex-col items-center text-center">
          <div className="flex flex-wrap items-center justify-center gap-3.5">
            <button
              type="button"
              onClick={onOpenDemo}
              className="inline-flex cursor-pointer items-center gap-2.5 rounded-full bg-gradient-to-r from-[#f59e0b] to-[#fbbf24] px-6 py-3.5 text-xs font-extrabold uppercase tracking-[0.08em] text-[#291d2c] shadow-xl transition hover:-translate-y-0.5 hover:brightness-105"
            >
              <span>Book a Free Demo</span>
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#291d2c] text-[#fbbf24]">
                <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </span>
            </button>
            <Link
              href="/signup"
              className="inline-flex items-center gap-2 rounded-full border border-white/35 bg-white/10 px-6 py-3.5 text-xs font-extrabold uppercase tracking-[0.08em] text-white transition hover:bg-white/20"
            >
              <span>Create Free Workspace</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
          <p className="mt-3 text-xs text-[#e6d2e5]/90">
            See the full setup for your own property in a guided walkthrough.
          </p>
        </Reveal>
      </div>

      <TornDivider colorClass="text-[#fcf9fc]" />
    </section>
  );
}
