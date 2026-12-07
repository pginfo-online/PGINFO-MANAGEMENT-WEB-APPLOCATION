"use client";

import { ArrowDown } from "lucide-react";
import { motion } from "framer-motion";
import { Reveal, TornDivider } from "./MotionPrimitives";
import { PAIN_POINTS } from "./landingData";

function PainIllustration({ kind }: { kind: "rent" | "beds" | "complaints" | "notebook" }) {
  if (kind === "rent") {
    return (
      <svg viewBox="0 0 260 150" className="h-36 w-auto" aria-hidden="true">
        <rect x="92" y="26" width="76" height="106" rx="14" fill="#ecddec" stroke="#4a2d4b" strokeWidth="2.5" />
        <rect x="102" y="42" width="56" height="72" rx="6" fill="#fcf9fc" stroke="#703d70" strokeWidth="1.5" />
        {/* Floating unpaid slips */}
        <g transform="rotate(-14 78 52)">
          <rect x="52" y="18" width="38" height="50" rx="5" fill="#fbbf24" stroke="#4a2d4b" strokeWidth="2" />
          <text x="64" y="48" fill="#4a2d4b" fontSize="18" fontWeight="800">₹</text>
        </g>
        <g transform="rotate(14 180 52)">
          <rect x="166" y="18" width="38" height="50" rx="5" fill="#703d70" stroke="#291d2c" strokeWidth="2" />
          <text x="178" y="48" fill="#fbbf24" fontSize="18" fontWeight="800">₹</text>
        </g>
        <circle cx="195" cy="116" r="14" fill="#fbbf24" stroke="#4a2d4b" strokeWidth="2" />
        <circle cx="212" cy="122" r="11" fill="#ecddec" stroke="#4a2d4b" strokeWidth="2" />
        <text x="115" y="84" fill="#a52548" fontSize="12" fontWeight="800">DUE!</text>
      </svg>
    );
  }
  if (kind === "beds") {
    return (
      <svg viewBox="0 0 260 150" className="h-36 w-auto" aria-hidden="true">
        <rect x="56" y="18" width="148" height="114" rx="8" fill="#fcf9fc" stroke="#4a2d4b" strokeWidth="2.5" />
        <line x1="56" y1="56" x2="204" y2="56" stroke="#4a2d4b" strokeWidth="2" />
        <line x1="56" y1="94" x2="204" y2="94" stroke="#4a2d4b" strokeWidth="2" />
        <line x1="130" y1="18" x2="130" y2="132" stroke="#4a2d4b" strokeWidth="2" />
        {/* Beds */}
        <rect x="68" y="30" width="44" height="16" rx="4" fill="#fbbf24" stroke="#4a2d4b" strokeWidth="1.8" />
        <rect x="144" y="30" width="44" height="16" rx="4" fill="#ecddec" stroke="#4a2d4b" strokeWidth="1.8" strokeDasharray="3 2" />
        <rect x="68" y="68" width="44" height="16" rx="4" fill="#703d70" stroke="#291d2c" strokeWidth="1.8" />
        <rect x="144" y="68" width="44" height="16" rx="4" fill="#fbbf24" stroke="#4a2d4b" strokeWidth="1.8" />
        <rect x="68" y="106" width="44" height="16" rx="4" fill="#ecddec" stroke="#4a2d4b" strokeWidth="1.8" strokeDasharray="3 2" />
        <circle cx="168" cy="113" r="11" fill="#a52548" />
        <text x="164" y="118" fill="#ffffff" fontSize="14" fontWeight="800">?</text>
      </svg>
    );
  }
  if (kind === "complaints") {
    return (
      <svg viewBox="0 0 260 150" className="h-36 w-auto" aria-hidden="true">
        <rect x="44" y="24" width="110" height="32" rx="12" fill="#ecddec" stroke="#4a2d4b" strokeWidth="2" />
        <text x="58" y="44" fill="#4a2d4b" fontSize="11" fontWeight="700">Geyser not working!</text>
        <rect x="96" y="64" width="120" height="32" rx="12" fill="#fde68a" stroke="#4a2d4b" strokeWidth="2" />
        <text x="110" y="84" fill="#291d2c" fontSize="11" fontWeight="700">Wi-Fi down 2nd floor</text>
        <rect x="58" y="104" width="118" height="32" rx="12" fill="#703d70" stroke="#291d2c" strokeWidth="2" />
        <text x="72" y="124" fill="#fcf9fc" fontSize="11" fontWeight="700">Water tap leaking...</text>
        <circle cx="204" cy="36" r="13" fill="#a52548" />
        <text x="195" y="41" fill="#ffffff" fontSize="11" fontWeight="800">99+</text>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 260 150" className="h-36 w-auto" aria-hidden="true">
      {/* Open register */}
      <rect x="44" y="24" width="76" height="98" rx="5" fill="#fcf9fc" stroke="#4a2d4b" strokeWidth="2.5" />
      <rect x="120" y="24" width="76" height="98" rx="5" fill="#f2eaf2" stroke="#4a2d4b" strokeWidth="2.5" />
      <line x1="58" y1="46" x2="106" y2="46" stroke="#703d70" strokeWidth="2" />
      <line x1="58" y1="62" x2="106" y2="62" stroke="#703d70" strokeWidth="2" />
      <line x1="58" y1="78" x2="106" y2="78" stroke="#703d70" strokeWidth="2" />
      <line x1="134" y1="46" x2="182" y2="46" stroke="#a52548" strokeWidth="2" />
      <line x1="134" y1="62" x2="182" y2="62" stroke="#703d70" strokeWidth="2" />
      <line x1="134" y1="78" x2="182" y2="78" stroke="#703d70" strokeWidth="2" />
      {/* Keys & stamp */}
      <circle cx="206" cy="108" r="14" fill="#fbbf24" stroke="#4a2d4b" strokeWidth="2" />
      <path d="M182 128l42-22" stroke="#4a2d4b" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

export default function PainPointsSection() {
  return (
    <section className="lp-surface-ink relative overflow-hidden pt-20 pb-24 sm:pt-24 sm:pb-28">
      <div aria-hidden="true" className="lp-blockprint pointer-events-none absolute inset-0" />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal className="grid grid-cols-1 items-end gap-6 lg:grid-cols-2">
          <h2 className="lp-font-display text-4xl font-extrabold uppercase leading-[0.93] tracking-tight text-[#fcf9fc] sm:text-5xl lg:text-[3.5rem]">
            Your PG Grew. <br />
            Your Systems <span className="text-[#fbbf24]">Didn&apos;t.</span>
          </h2>
          <div className="lg:pl-8">
            <div className="inline-flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.15em] text-[#e6d2e5]">
              <span lang="hi" className="lp-font-deva text-base font-bold normal-case text-[#fbbf24]">
                सिरदर्द
              </span>
              <span aria-hidden="true">·</span>
              <span>Sound Familiar?</span>
            </div>
            <p className="mt-2.5 text-sm leading-relaxed text-[#f4e7f3]/85 sm:text-base">
              Paper registers, Excel sheets, and scattered WhatsApp groups work for 10 beds. As your property grows, they quietly drain time and revenue every day.
            </p>
          </div>
        </Reveal>

        <div className="lp-rule-dots mt-8 text-white/25" aria-hidden="true" />

        {/* 2x2 Grid of Cream Cards */}
        <div className="mt-10 grid grid-cols-1 gap-7 md:grid-cols-2">
          {PAIN_POINTS.map((item, idx) => (
            <Reveal key={item.title} delay={idx * 0.08}>
              <motion.article
                whileHover={{ y: -4 }}
                transition={{ type: "spring", stiffness: 280, damping: 22 }}
                className="group flex h-full flex-col"
              >
                <div className="flex items-center justify-center rounded-2xl border border-[#e2d6e2] bg-[#fcf9fc] px-6 py-7 shadow-[0_18px_40px_-14px_rgba(0,0,0,0.45)] transition-transform group-hover:shadow-[0_24px_50px_-14px_rgba(245,158,11,0.22)]">
                  <PainIllustration kind={item.illustration} />
                </div>
                <div className="mt-4 flex items-start gap-3">
                  <span
                    lang="hi"
                    className="lp-font-deva mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#f59e0b] to-[#fbbf24] text-sm font-bold text-[#291d2c]"
                  >
                    {item.numeral}
                  </span>
                  <div>
                    <h3 className="lp-font-display text-lg font-extrabold uppercase tracking-tight text-white">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-[#e6d2e5]/90">
                      {item.description}
                    </p>
                  </div>
                </div>
              </motion.article>
            </Reveal>
          ))}
        </div>

        {/* Bottom Gold Highlight Strip matching reference ref-4 */}
        <Reveal delay={0.15}>
          <div className="mt-12 flex flex-col items-start justify-between gap-4 rounded-2xl bg-gradient-to-r from-[#f59e0b] via-[#fbbf24] to-[#f59e0b] px-6 py-5 text-[#291d2c] shadow-2xl sm:flex-row sm:items-center sm:px-8">
            <p className="lp-font-display text-xl font-extrabold uppercase tracking-tight sm:text-2xl">
              PgInfo solves all four in{" "}
              <span className="text-[#4a2d4b] underline decoration-[#4a2d4b]/40 underline-offset-4">
                one platform.
              </span>
            </p>
            <a
              href="#features"
              className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#291d2c] px-5 py-2.5 text-xs font-extrabold uppercase tracking-[0.08em] text-[#fcf9fc] transition hover:bg-[#4a2d4b]"
            >
              <span>See What It Does</span>
              <ArrowDown className="h-3.5 w-3.5 text-[#fbbf24]" aria-hidden="true" />
            </a>
          </div>
        </Reveal>
      </div>

      <TornDivider colorClass="text-[#3e2640]" />
    </section>
  );
}
