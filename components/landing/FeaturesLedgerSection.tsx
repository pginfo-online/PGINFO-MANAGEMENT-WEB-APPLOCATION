"use client";

import {
  ArrowRight,
  BedDouble,
  Building2,
  FileSpreadsheet,
  Gauge,
  IndianRupee,
  MessageSquareWarning,
  Users,
} from "lucide-react";
import Link from "next/link";
import { Reveal, TornDivider } from "./MotionPrimitives";
import { LEDGER_FEATURES } from "./landingData";

const FEATURE_ICONS = [
  IndianRupee,
  Users,
  BedDouble,
  MessageSquareWarning,
  Gauge,
  FileSpreadsheet,
];

export default function FeaturesLedgerSection() {
  return (
    <section
      id="features"
      className="lp-surface-plum relative scroll-mt-20 overflow-hidden pt-20 pb-24 sm:pt-24 sm:pb-28"
    >
      <div aria-hidden="true" className="lp-blockprint pointer-events-none absolute inset-0" />

      <div className="relative mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <Reveal className="text-center">
          <div className="inline-flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.16em] text-[#f4e7f3]">
            <span lang="hi" className="lp-font-deva text-base font-bold normal-case text-[#fbbf24]">
              सब एक जगह
            </span>
            <span aria-hidden="true">·</span>
            <span>Everything in One App</span>
          </div>

          <h2 className="lp-font-display mt-3 text-4xl font-extrabold uppercase leading-[0.94] tracking-tight text-white sm:text-5xl">
            Everything you <br />
            need to{" "}
            <span className="bg-gradient-to-r from-[#fbbf24] to-[#fde68a] bg-clip-text text-transparent">
              run your PG.
            </span>
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-[#f4e7f3]/90 sm:text-base">
            One unified management workspace instead of paper registers, Excel sheets, and endless WhatsApp groups.
          </p>
        </Reveal>

        {/* Cream Ledger Card matching reference ref-5 */}
        <Reveal delay={0.12} className="relative mt-10">
          {/* Rotating Circular Stamp Seal */}
          <div
            aria-hidden="true"
            className="absolute -right-3 -top-7 z-20 hidden h-20 w-20 items-center justify-center rounded-full border-2 border-[#e2d6e2] bg-[#fcf9fc] shadow-xl sm:flex"
          >
            <svg viewBox="0 0 100 100" className="lp-spin-slow h-16 w-16">
              <defs>
                <path
                  id="lp-seal-circle"
                  d="M 50, 50 m -36, 0 a 36,36 0 1,1 72,0 a 36,36 0 1,1 -72,0"
                />
              </defs>
              <text
                fill="#4a2d4b"
                fontSize="9.5"
                fontWeight="800"
                letterSpacing="2.2"
              >
                <textPath href="#lp-seal-circle">
                  PGINFO • ALL IN ONE • INDIA •
                </textPath>
              </text>
            </svg>
            <span className="absolute inline-flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-[#4a2d4b] to-[#793f73] text-white">
              <Building2 className="h-4 w-4" />
            </span>
          </div>

          <div className="lp-ledger-sheet overflow-hidden">
            {/* Stitched ledger binding top */}
            <div className="lp-ledger-binding" aria-hidden="true" />

            <div className="relative grid grid-cols-1 divide-y divide-dashed divide-[#d7c6d7] md:grid-cols-2 md:divide-x md:divide-y-0">
              {LEDGER_FEATURES.map((feat, idx) => {
                const Icon = FEATURE_ICONS[idx] ?? Building2;
                const borderBottomClass =
                  idx < 4 ? "md:border-b md:border-dashed md:border-[#d7c6d7]" : "";
                return (
                  <div
                    key={feat.title}
                    className={`group relative flex items-start gap-4 p-6 transition-colors hover:bg-[#f8f4f8] sm:p-7 ${borderBottomClass}`}
                  >
                    {/* Vertical ledger margin line on left edge */}
                    <span
                      aria-hidden="true"
                      className="hidden h-full w-[3px] shrink-0 border-x border-[#a52548]/30 sm:block"
                    />
                    <span
                      lang="hi"
                      className="lp-font-deva text-lg font-bold text-[#d97706]"
                    >
                      {feat.numeral}
                    </span>

                    <div className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#ecddec] text-[#623062] transition-transform group-hover:scale-105">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <span className="inline-block text-[10px] font-extrabold uppercase tracking-[0.12em] text-[#703d70]">
                        {feat.tag}
                      </span>
                      <h3 className="lp-font-display mt-0.5 text-lg font-extrabold uppercase tracking-tight text-[#291d2c]">
                        {feat.title}
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#685565]">
                        {feat.description}
                      </p>
                      <Link
                        href="/login"
                        className="mt-3 inline-flex items-center gap-1 text-xs font-extrabold uppercase tracking-[0.08em] text-[#703d70] transition-colors hover:text-[#4a2d4b]"
                      >
                        <span>Explore in Dashboard</span>
                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <p className="mt-5 text-center text-xs font-semibold text-[#f4e7f3]/90 sm:text-sm">
            Have more than one PG or hostel? Manage all of them from one PgInfo login with custom warden permissions.
          </p>
        </Reveal>
      </div>

      <TornDivider colorClass="text-[#f59e0b]" />
    </section>
  );
}
