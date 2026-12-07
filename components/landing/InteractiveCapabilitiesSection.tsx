"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import PhoneMockup from "./PhoneMockup";
import { Reveal } from "./MotionPrimitives";
import { APP_SCREENS, INTERACTIVE_CAPABILITIES } from "./landingData";

export default function InteractiveCapabilitiesSection() {
  const [activeCapId, setActiveCapId] = useState(INTERACTIVE_CAPABILITIES[0].id);

  const activeCap =
    INTERACTIVE_CAPABILITIES.find((item) => item.id === activeCapId) ??
    INTERACTIVE_CAPABILITIES[0];

  const matchedScreen =
    APP_SCREENS.find((screen) => screen.id === activeCap.screenId) ?? APP_SCREENS[0];

  return (
    <section className="lp-surface-cream py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal className="text-center">
          <span className="inline-flex items-center rounded-full border border-[#e2d6e2] bg-[#ecddec] px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#623062]">
            Interactive Platform Tour
          </span>
          <h2 className="lp-font-display mt-3 text-3xl font-extrabold uppercase leading-[0.96] tracking-tight text-[#291d2c] sm:text-4xl lg:text-[2.75rem]">
            Built to{" "}
            <span className="bg-gradient-to-r from-[#4a2d4b] to-[#793f73] bg-clip-text text-transparent">
              save hours
            </span>{" "}
            every single day.
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-[#685565] sm:text-base">
            Click any workflow below to inspect how PgInfo handles collections, leads, operations, and reporting.
          </p>
        </Reveal>

        {/* RentOk-inspired Split Interactive Feature Container */}
        <Reveal delay={0.1} className="mt-10 rounded-3xl border border-[#e2d6e2] bg-white p-5 shadow-[0_24px_60px_-24px_rgba(74,45,75,0.22)] sm:p-8 lg:p-10">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-12">
            {/* Left Clickable Tabs */}
            <div className="space-y-3" role="tablist" aria-label="Platform capabilities">
              {INTERACTIVE_CAPABILITIES.map((cap) => {
                const isSelected = cap.id === activeCap.id;
                return (
                  <button
                    key={cap.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveCapId(cap.id)}
                    className={`w-full cursor-pointer rounded-2xl border p-4 text-left transition-all duration-200 ${
                      isSelected
                        ? "border-[#703d70] bg-gradient-to-r from-[#f8f4f8] to-[#ecddec]/75 shadow-md"
                        : "border-[#e2d6e2] bg-white hover:border-[#ad86aa] hover:bg-[#fcf9fc]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.1em] ${
                          isSelected
                            ? "bg-[#4a2d4b] text-white"
                            : "bg-[#f2eaf2] text-[#685565]"
                        }`}
                      >
                        {cap.badge}
                      </span>
                      <ArrowRight
                        className={`h-4 w-4 transition-transform ${
                          isSelected ? "translate-x-0.5 text-[#4a2d4b]" : "text-[#957f94]"
                        }`}
                        aria-hidden="true"
                      />
                    </div>
                    <h3 className="lp-font-display mt-2 text-lg font-extrabold tracking-tight text-[#291d2c]">
                      {cap.title}
                    </h3>
                    <p className="mt-0.5 text-xs font-medium text-[#685565]">
                      {cap.subtitle}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Right Dynamic Screen + Checklist */}
            <div className="rounded-3xl border border-[#e2d6e2] bg-gradient-to-br from-[#f8f4f8] via-[#fcf9fc] to-[#e2eeed]/60 p-5 sm:p-7">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeCap.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.25 }}
                  className="grid grid-cols-1 items-center gap-6 sm:grid-cols-[210px_minmax(0,1fr)]"
                >
                  <div className="mx-auto w-[195px] sm:w-[210px]">
                    <PhoneMockup
                      src={matchedScreen.src}
                      alt={matchedScreen.alt}
                      className="!w-full"
                      glowClassName="from-[#703d70]/25 to-transparent"
                    />
                  </div>

                  <div>
                    <p className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#703d70]">
                      {activeCap.badge} Workflow
                    </p>
                    <h4 className="lp-font-display mt-1 text-xl font-extrabold leading-tight text-[#291d2c]">
                      {activeCap.title}
                    </h4>
                    <ul className="mt-4 space-y-2.5">
                      {activeCap.points.map((pt) => (
                        <li
                          key={pt}
                          className="flex items-start gap-2.5 text-xs font-medium leading-relaxed text-[#291d2c] sm:text-sm"
                        >
                          <CheckCircle2
                            className="mt-0.5 h-4 w-4 shrink-0 text-[#703d70]"
                            aria-hidden="true"
                          />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                    <Link
                      href="/login"
                      className="mt-5 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#4a2d4b] to-[#793f73] px-5 py-2.5 text-xs font-extrabold uppercase tracking-[0.07em] text-white shadow-md transition hover:brightness-110"
                    >
                      <span>Try It in Dashboard</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
