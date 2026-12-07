"use client";

import { Building2 } from "lucide-react";
import { AnimatedCounter, Reveal } from "./MotionPrimitives";
import { OPERATOR_NAMES, TRUST_STATS } from "./landingData";

export default function TrustMetricsSection() {
  return (
    <section className="lp-surface-cream relative py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal className="text-center">
          <div className="inline-flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.16em] text-[#685565]">
            <span lang="hi" className="lp-font-deva text-base font-bold normal-case text-[#d97706]">
              भरोसा
            </span>
            <span aria-hidden="true">·</span>
            <span>Trusted Across India</span>
          </div>

          <h2 className="lp-font-display mx-auto mt-3 max-w-3xl text-3xl font-extrabold uppercase leading-[0.98] tracking-tight text-[#291d2c] sm:text-4xl lg:text-[2.75rem]">
            Trusted by{" "}
            <span className="bg-gradient-to-r from-[#4a2d4b] to-[#793f73] bg-clip-text text-transparent">
              20,000+ PG, Hostel &amp; Co-Living
            </span>{" "}
            Operators
          </h2>
        </Reveal>

        {/* 4-column dotted-border stat matrix matching reference ref-2 */}
        <Reveal delay={0.1} className="mt-10 border-y border-dashed border-[#c7b3c7]">
          <div className="grid grid-cols-2 divide-y divide-dashed divide-[#c7b3c7] sm:grid-cols-4 sm:divide-x sm:divide-y-0">
            {TRUST_STATS.map((stat) => (
              <div
                key={stat.label}
                className="flex flex-col items-center justify-center px-4 py-7 text-center"
              >
                <p className="lp-font-display bg-gradient-to-r from-[#4a2d4b] to-[#793f73] bg-clip-text text-3xl font-extrabold tracking-tight text-transparent sm:text-4xl">
                  <AnimatedCounter
                    value={stat.value}
                    suffix={stat.suffix}
                    decimals={stat.decimals ?? 0}
                  />
                </p>
                <p className="mt-1.5 text-xs font-extrabold uppercase tracking-[0.1em] text-[#291d2c]">
                  {stat.label}
                </p>
                <p className="mt-0.5 text-[11px] font-medium text-[#685565]">
                  {stat.sublabel}
                </p>
              </div>
            ))}
          </div>
        </Reveal>

        {/* Subtle Operator Logo Marquee */}
        <div className="relative mt-10 overflow-hidden py-2">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 z-10 w-14 bg-gradient-to-r from-[#f8f4f8] to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 z-10 w-14 bg-gradient-to-l from-[#f8f4f8] to-transparent"
          />
          <div className="lp-marquee-track gap-6">
            {[...OPERATOR_NAMES, ...OPERATOR_NAMES].map((brand, idx) => (
              <div
                key={`${brand}-${idx}`}
                className="inline-flex shrink-0 items-center gap-2 rounded-full border border-[#e2d6e2] bg-white/80 px-4 py-2 text-xs font-bold uppercase tracking-[0.08em] text-[#685565] shadow-xs"
              >
                <Building2 className="h-3.5 w-3.5 text-[#703d70]" aria-hidden="true" />
                <span>{brand}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
