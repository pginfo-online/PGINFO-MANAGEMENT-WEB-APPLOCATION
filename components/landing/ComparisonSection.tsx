"use client";

import { ArrowRight, CheckCircle2, XCircle } from "lucide-react";
import { Reveal, TornDivider } from "./MotionPrimitives";
import { COMPARISON_ROWS } from "./landingData";

interface ComparisonSectionProps {
  onOpenDemo: () => void;
}

export default function ComparisonSection({ onOpenDemo }: ComparisonSectionProps) {
  return (
    <section
      id="compare"
      className="lp-surface-cream relative scroll-mt-20 overflow-hidden pt-20 pb-24 sm:pt-24 sm:pb-28"
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <Reveal className="text-center">
          <div className="inline-flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.16em] text-[#685565]">
            <span lang="hi" className="lp-font-deva text-base font-bold normal-case text-[#703d70]">
              बदलाव
            </span>
            <span aria-hidden="true">·</span>
            <span>Before &amp; After</span>
          </div>

          <h2 className="lp-font-display mx-auto mt-3 max-w-3xl text-4xl font-extrabold uppercase leading-[0.94] tracking-tight text-[#291d2c] sm:text-5xl">
            Why Operators Switch <br />
            From{" "}
            <span className="bg-gradient-to-r from-[#4a2d4b] to-[#793f73] bg-clip-text text-transparent">
              Excel &amp; Registers
            </span>
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-[#685565] sm:text-base">
            What changes the month your PG moves from manual registers to PgInfo.
          </p>
        </Reveal>

        {/* Ledger Comparison Table matching reference ref-8 */}
        <Reveal delay={0.1} className="mt-10 overflow-hidden rounded-3xl border border-[#e2d6e2] bg-white shadow-[0_24px_60px_-20px_rgba(41,29,44,0.2)]">
          {/* Header Row */}
          <div className="grid grid-cols-1 md:grid-cols-2">
            <div className="flex items-center gap-2.5 bg-gradient-to-r from-[#7f1d1d] to-[#a52548] px-6 py-4 text-white">
              <span lang="hi" className="lp-font-deva text-base font-bold text-[#fde68a]">
                बही-खाता
              </span>
              <span className="text-xs font-extrabold uppercase tracking-[0.12em]">
                Registers &amp; Excel
              </span>
            </div>
            <div className="flex items-center gap-2.5 bg-gradient-to-r from-[#4a2d4b] to-[#793f73] px-6 py-4 text-white">
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-white text-[11px] font-black text-[#4a2d4b]">
                P
              </span>
              <span className="text-xs font-extrabold uppercase tracking-[0.12em]">
                PgInfo Smart Platform
              </span>
            </div>
          </div>

          {/* Comparison Rows */}
          <div className="divide-y divide-[#e2d6e2]">
            {COMPARISON_ROWS.map((row) => (
              <div key={row.newWay} className="grid grid-cols-1 md:grid-cols-2">
                <div className="flex items-center gap-3 bg-[#fdf7f7] px-6 py-4 text-sm text-[#7f1d1d]">
                  <XCircle className="h-4 w-4 shrink-0 text-[#a52548]/70" aria-hidden="true" />
                  <span className="font-medium line-through decoration-[#a52548]/40">
                    {row.oldWay}
                  </span>
                </div>
                <div className="flex items-center gap-3 bg-white px-6 py-4 text-sm font-semibold text-[#291d2c]">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#703d70]" aria-hidden="true" />
                  <span>{row.newWay}</span>
                </div>
              </div>
            ))}
          </div>
        </Reveal>

        <div className="mt-9 flex justify-center">
          <button
            type="button"
            onClick={onOpenDemo}
            className="inline-flex cursor-pointer items-center gap-2.5 rounded-full bg-gradient-to-r from-[#4a2d4b] to-[#793f73] px-6 py-3.5 text-xs font-extrabold uppercase tracking-[0.08em] text-white shadow-lg transition hover:-translate-y-0.5 hover:brightness-110"
          >
            <span>Book a Free Demo</span>
            <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-white text-[#4a2d4b]">
              <ArrowRight className="h-3 w-3" aria-hidden="true" />
            </span>
          </button>
        </div>
      </div>

      <TornDivider colorClass="text-[#efe6f2]" />
    </section>
  );
}
