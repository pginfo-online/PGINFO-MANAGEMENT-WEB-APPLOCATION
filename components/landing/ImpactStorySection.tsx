"use client";

import { ArrowRight, TrendingUp } from "lucide-react";
import { motion } from "framer-motion";
import { Reveal, TornDivider } from "./MotionPrimitives";

interface ImpactStorySectionProps {
  onOpenDemo: () => void;
}

const IMPACT_METRICS = [
  { value: "2.6x", label: "Bed Growth in 1 Year" },
  { value: "Multi-Branch", label: "On One Dashboard" },
  { value: "4.5 hrs", label: "Saved Every Day" },
  { value: "99.4%", label: "Rent Collected on Time" },
];

export default function ImpactStorySection({ onOpenDemo }: ImpactStorySectionProps) {
  return (
    <section className="lp-surface-cream relative overflow-hidden pt-16 pb-24 sm:pt-20 sm:pb-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal className="text-center">
          <div className="inline-flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.16em] text-[#685565]">
            <span lang="hi" className="lp-font-deva text-base font-bold normal-case text-[#d97706]">
              परिणाम
            </span>
            <span aria-hidden="true">·</span>
            <span>Real Operator Growth</span>
          </div>

          <h2 className="lp-font-display mx-auto mt-3 max-w-2xl text-4xl font-extrabold uppercase leading-[0.94] tracking-tight text-[#291d2c] sm:text-5xl">
            From 500 beds to{" "}
            <span className="bg-gradient-to-r from-[#4a2d4b] to-[#793f73] bg-clip-text text-transparent">
              1,300+ in just one year.
            </span>
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-[#685565] sm:text-base">
            When rent tracking, tenant onboarding, and bed availability run on autopilot, operators expand faster without multiplying staff.
          </p>
        </Reveal>

        {/* Dual Feature Story Cards matching pgmaster step_18_shot_1 */}
        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Left Deep Aubergine Quote Card */}
          <Reveal delay={0.08}>
            <div className="lp-surface-ink relative flex h-full flex-col justify-between overflow-hidden rounded-3xl p-7 shadow-xl sm:p-9">
              <div aria-hidden="true" className="lp-blockprint pointer-events-none absolute inset-0" />
              <div className="relative">
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#f59e0b] to-[#fbbf24] text-xs font-extrabold text-[#291d2c]">
                    SP
                  </span>
                  <div>
                    <p className="text-xs font-extrabold uppercase tracking-[0.1em] text-white">
                      StayPrime Executive PGs
                    </p>
                    <p className="text-xs text-[#e6d2e5]">
                      Multi-Branch Operator · Bengaluru &amp; Bhubaneswar
                    </p>
                  </div>
                </div>

                <blockquote className="mt-6 text-lg font-medium leading-relaxed text-[#fcf9fc] sm:text-xl">
                  &ldquo;We spent 4 hours every evening matching WhatsApp payment screenshots and checking paper registers. Moving to a unified platform gave us our time back and let us scale past 1,300 beds.&rdquo;
                </blockquote>
              </div>

              <div className="relative mt-8">
                <div className="lp-rule-dots text-white/25" aria-hidden="true" />
                <div className="mt-5 flex items-center gap-3">
                  <div className="flex -space-x-2">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#241728] bg-[#fbbf24] text-xs font-extrabold text-[#291d2c]">
                      SS
                    </span>
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#241728] bg-[#fcf9fc] text-xs font-extrabold text-[#4a2d4b]">
                      MS
                    </span>
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white">Suresh &amp; Mukesh Sahu</p>
                    <p className="text-xs text-[#e6d2e5]">Co-Founders, Multi-PG Portfolio</p>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>

          {/* Right Plum Gradient Growth Card */}
          <Reveal delay={0.14}>
            <div className="lp-surface-plum relative flex h-full flex-col justify-between overflow-hidden rounded-3xl p-7 shadow-xl sm:p-9">
              <div aria-hidden="true" className="lp-blockprint pointer-events-none absolute inset-0" />
              <div className="relative flex items-start justify-between gap-4">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-[#e6d2e5]">
                    After Switching to Digital Ops
                  </p>
                  <h3 className="lp-font-display mt-1 text-4xl font-extrabold uppercase leading-none text-white sm:text-5xl">
                    +800 Beds <span className="text-[#fbbf24]">in 1 Year</span>
                  </h3>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-gradient-to-r from-[#f59e0b] to-[#fbbf24] px-3.5 py-1.5 text-xs font-extrabold text-[#291d2c] shadow-md">
                  <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>2.6x</span>
                </span>
              </div>

              <div className="relative mt-8 space-y-5">
                {/* Before bar */}
                <div>
                  <div className="flex items-end justify-between text-xs font-bold">
                    <div>
                      <p className="text-[#e6d2e5]">Years 1–3</p>
                      <p className="text-[#f4e7f3]/80">Manual registers &amp; WhatsApp</p>
                    </div>
                    <p className="lp-font-display text-base font-extrabold text-white">500 BEDS</p>
                  </div>
                  <div className="mt-2 h-3.5 w-full overflow-hidden rounded-full bg-black/25">
                    <motion.div
                      initial={{ width: 0 }}
                      whileInView={{ width: "38%" }}
                      viewport={{ once: true, amount: 0.5 }}
                      transition={{ duration: 0.8, ease: [0.2, 0.75, 0.25, 1] }}
                      className="h-full rounded-full bg-white/45"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-center">
                  <span className="rounded-full bg-[#fcf9fc] px-4 py-1 text-[10px] font-extrabold uppercase tracking-[0.12em] text-[#4a2d4b] shadow-sm">
                    Switched to Automated Management
                  </span>
                </div>

                {/* After bar */}
                <div>
                  <div className="flex items-end justify-between text-xs font-bold">
                    <div>
                      <p className="text-[#fbbf24]">Just 12 Months Later</p>
                      <p className="text-[#f4e7f3]/90">AutoPay, Bed Matrix &amp; Staff App</p>
                    </div>
                    <p className="lp-font-display text-lg font-extrabold text-[#fbbf24]">
                      1,300+ BEDS
                    </p>
                  </div>
                  <div className="mt-2 h-4 w-full overflow-hidden rounded-full bg-black/25">
                    <motion.div
                      initial={{ width: 0 }}
                      whileInView={{ width: "96%" }}
                      viewport={{ once: true, amount: 0.5 }}
                      transition={{ duration: 1, delay: 0.15, ease: [0.2, 0.75, 0.25, 1] }}
                      className="h-full rounded-full bg-gradient-to-r from-[#f59e0b] to-[#fde68a]"
                    />
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>

        {/* 4-Metric Dotted Strip */}
        <Reveal delay={0.18} className="mt-10 border-y border-dashed border-[#c7b3c7]">
          <div className="grid grid-cols-2 divide-y divide-dashed divide-[#c7b3c7] sm:grid-cols-4 sm:divide-x sm:divide-y-0">
            {IMPACT_METRICS.map((m) => (
              <div key={m.label} className="px-4 py-6 text-center">
                <p className="lp-font-display bg-gradient-to-r from-[#4a2d4b] to-[#793f73] bg-clip-text text-2xl font-extrabold text-transparent sm:text-3xl">
                  {m.value}
                </p>
                <p className="mt-1 text-[11px] font-extrabold uppercase tracking-[0.1em] text-[#685565]">
                  {m.label}
                </p>
              </div>
            ))}
          </div>
        </Reveal>

        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={onOpenDemo}
            className="inline-flex cursor-pointer items-center gap-2.5 rounded-full bg-gradient-to-r from-[#4a2d4b] to-[#793f73] px-6 py-3 text-xs font-extrabold uppercase tracking-[0.08em] text-white shadow-lg transition hover:-translate-y-0.5 hover:brightness-110"
          >
            <span>Book a Free Demo</span>
            <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-white text-[#4a2d4b]">
              <ArrowRight className="h-3 w-3" aria-hidden="true" />
            </span>
          </button>
        </div>
      </div>

      <TornDivider colorClass="text-[#1b101e]" />
    </section>
  );
}
