"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  BedDouble,
  Building,
  Building2,
  CheckCircle2,
  Home,
  ShieldCheck,
  Sparkles,
  Star,
} from "lucide-react";
import PhoneMockup from "./PhoneMockup";
import { PROPERTY_SEGMENTS, type PropertySegmentId } from "./landingData";

interface HeroSectionProps {
  onOpenDemo: (presetSegment?: PropertySegmentId) => void;
}

const SEGMENT_ICONS: Record<PropertySegmentId, typeof Building2> = {
  pg: BedDouble,
  coliving: Building2,
  flats: Building,
  studio: Home,
};

export default function HeroSection({ onOpenDemo }: HeroSectionProps) {
  const [selectedId, setSelectedId] = useState<PropertySegmentId>("pg");
  const [manualChoice, setManualChoice] = useState(false);

  // Subtle auto-rotation inspired by RentOk hero until the visitor selects a property type
  useEffect(() => {
    if (manualChoice) return;
    const timer = window.setInterval(() => {
      setSelectedId((prev) => {
        const idx = PROPERTY_SEGMENTS.findIndex((s) => s.id === prev);
        return PROPERTY_SEGMENTS[(idx + 1) % PROPERTY_SEGMENTS.length].id;
      });
    }, 4200);
    return () => window.clearInterval(timer);
  }, [manualChoice]);

  const activeSegment =
    PROPERTY_SEGMENTS.find((s) => s.id === selectedId) ?? PROPERTY_SEGMENTS[0];

  return (
    <section className="lp-surface-plum relative overflow-hidden pt-24 pb-20 sm:pt-28 sm:pb-24 lg:pt-32 lg:pb-28">
      {/* Subtle architectural blockprint background */}
      <div aria-hidden="true" className="lp-blockprint pointer-events-none absolute inset-0" />

      {/* Decorative ambient gradient orbs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-20 h-72 w-72 rounded-full bg-[#9b5594]/30 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-0 top-10 h-96 w-96 rounded-full bg-[#f59e0b]/15 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Dotted editorial top rule */}
        <div className="lp-rule-dots text-white/35" aria-hidden="true" />

        <div className="mt-10 grid grid-cols-1 items-center gap-12 lg:mt-12 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)] lg:gap-10">
          {/* Left Hero Copy + Interactive Selector + CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.2, 0.75, 0.25, 1] }}
            className="flex flex-col items-start"
          >
            {/* Bilingual Eyebrow matching reference ref-1 */}
            <div className="inline-flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-bold uppercase tracking-[0.15em] sm:text-[13px]">
              <span lang="hi" className="lp-font-deva text-lg font-bold normal-case tracking-normal text-[#fbbf24]">
                नमस्ते
              </span>
              <span className="h-1 w-1 rounded-full bg-white/40" aria-hidden="true" />
              <span className="text-[#f4e7f3]">PG, Hostel &amp; Co-Living Management Platform</span>
            </div>

            {/* Expressive Condensed Display H1 */}
            <h1 className="lp-font-display mt-4 text-[2.65rem] font-extrabold uppercase leading-[0.94] tracking-[-0.025em] text-white sm:text-[3.5rem] xl:text-[4.35rem]">
              Manage your{" "}
              <span className="relative inline-block">
                <AnimatePresence mode="wait">
                  <motion.span
                    key={activeSegment.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.28, ease: [0.2, 0.75, 0.25, 1] }}
                    className="inline-block bg-gradient-to-r from-[#fbbf24] via-[#fde68a] to-[#f59e0b] bg-clip-text text-transparent"
                  >
                    {activeSegment.headlineWord},
                  </motion.span>
                </AnimatePresence>
              </span>{" "}
              <br className="hidden sm:block" />
              right from your phone.
            </h1>

            {/* Dynamic Sub-copy */}
            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#f4e7f3]/90 sm:text-lg">
              {activeSegment.summary}
            </p>

            {/* RentOk-inspired Property Type Selector */}
            <div className="mt-6 w-full max-w-xl">
              <p className="mb-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#e6d2e5]">
                I manage a
              </p>
              <div
                role="radiogroup"
                aria-label="Select your property type"
                className="grid grid-cols-2 gap-2.5 sm:grid-cols-4"
              >
                {PROPERTY_SEGMENTS.map((segment) => {
                  const Icon = SEGMENT_ICONS[segment.id];
                  const active = segment.id === selectedId;
                  return (
                    <button
                      key={segment.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => {
                        setSelectedId(segment.id);
                        setManualChoice(true);
                      }}
                      className={`group flex cursor-pointer items-center gap-2 rounded-2xl border px-3 py-2.5 text-left text-xs font-bold transition-all duration-200 ${
                        active
                          ? "border-[#fbbf24] bg-white text-[#291d2c] shadow-lg ring-2 ring-[#fbbf24]/40"
                          : "border-white/20 bg-white/10 text-white/90 backdrop-blur-sm hover:border-white/40 hover:bg-white/15"
                      }`}
                    >
                      <span
                        className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-xl transition-colors ${
                          active
                            ? "bg-[#ecddec] text-[#623062]"
                            : "bg-white/15 text-[#fbbf24]"
                        }`}
                      >
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <span className="leading-tight">{segment.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Primary CTA Buttons */}
            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => onOpenDemo(selectedId)}
                className="inline-flex cursor-pointer items-center gap-2.5 rounded-full bg-gradient-to-r from-[#f59e0b] to-[#fbbf24] px-6 py-3.5 text-sm font-extrabold uppercase tracking-[0.06em] text-[#291d2c] shadow-[0_14px_32px_-8px_rgba(245,158,11,0.55)] transition hover:-translate-y-0.5 hover:brightness-105"
              >
                <span>Book a Free Demo</span>
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#291d2c] text-[#fbbf24]">
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </button>

              <Link
                href="/login"
                className="inline-flex items-center gap-2.5 rounded-full border border-white/40 bg-white/12 px-6 py-3.5 text-sm font-bold uppercase tracking-[0.06em] text-white backdrop-blur-md transition hover:-translate-y-0.5 hover:border-white hover:bg-white/20"
              >
                <span>Login to Dashboard</span>
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-white text-[#4a2d4b]">
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </Link>
            </div>

            {/* Social Proof & Rating Strip */}
            <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-bold uppercase tracking-[0.1em] text-[#f4e7f3]">
              <div className="flex items-center gap-1" aria-label="Rated 4.8 out of 5 stars">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className="h-3.5 w-3.5 fill-[#fbbf24] text-[#fbbf24]"
                    aria-hidden="true"
                  />
                ))}
              </div>
              <span>Rated 4.8/5 by 20,000+ Landlords</span>
              <span className="hidden text-white/35 sm:inline">•</span>
              <span className="inline-flex items-center gap-1.5 text-[#e2eeed]">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#fbbf24]" aria-hidden="true" />
                {activeSegment.highlightBadge}
              </span>
            </div>
          </motion.div>

          {/* Right Column: Real PgInfo App Screenshot inside Tilted Phone + Floating Badges */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.12, ease: [0.2, 0.75, 0.25, 1] }}
            className="relative flex items-center justify-center py-4"
          >
            {/* Floating Metric Pill - Top Left */}
            <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -left-2 top-8 z-20 hidden rounded-2xl border border-white/25 bg-[#1d1220]/90 px-3.5 py-2.5 text-white shadow-2xl backdrop-blur-md sm:flex sm:items-center sm:gap-2.5 lg:-left-6"
            >
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#fbbf24]/20 text-[#fbbf24]">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#e6d2e5]">
                  AutoPay &amp; UPI
                </p>
                <p className="text-xs font-extrabold text-white">99.4% On-Time Rent</p>
              </div>
            </motion.div>

            <PhoneMockup
              src="/assets/home.jpeg"
              alt="PgInfo live home dashboard showing today's collection, smart tools, and landlord ratings"
              priority
              tilt="right"
            />

            {/* Floating Metric Pill - Bottom Right */}
            <motion.div
              animate={{ y: [0, 6, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 0.6 }}
              className="absolute -right-2 bottom-10 z-20 hidden rounded-2xl border border-[#e2d6e2] bg-[#fcf9fc]/95 px-3.5 py-2.5 text-[#291d2c] shadow-2xl backdrop-blur-md sm:flex sm:items-center sm:gap-2.5 lg:-right-6"
            >
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#e2eeed] text-[#175e4d]">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#685565]">
                  Cashfree Verified
                </p>
                <p className="text-xs font-extrabold text-[#291d2c]">Instant Bank Payouts</p>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>

      {/* Organic Torn Paper Edge Transition to Cream Section */}
      <svg
        viewBox="0 0 1440 36"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="lp-torn-divider absolute bottom-0 left-0 right-0 text-[#fcf9fc]"
      >
        <path
          fill="currentColor"
          d="M0,24 L38,16 L76,26 L122,14 L168,25 L210,18 L256,28 L302,15 L350,24 L398,17 L446,27 L492,14 L540,25 L590,16 L640,26 L690,15 L742,27 L794,16 L844,25 L896,17 L946,26 L998,14 L1050,25 L1104,17 L1156,27 L1210,15 L1264,24 L1318,16 L1372,26 L1414,18 L1440,22 L1440,36 L0,36 Z"
        />
      </svg>
    </section>
  );
}
