"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Smartphone } from "lucide-react";
import PhoneMockup from "./PhoneMockup";
import { Reveal, TornDivider } from "./MotionPrimitives";
import { APP_SCREENS } from "./landingData";

export default function AppShowcaseSection() {
  const [activeId, setActiveId] = useState(APP_SCREENS[1].id);
  const activeScreen =
    APP_SCREENS.find((screen) => screen.id === activeId) ?? APP_SCREENS[0];

  // Show 3 phones on desktop: left neighbor, active center, right neighbor
  const activeIdx = APP_SCREENS.findIndex((s) => s.id === activeScreen.id);
  const prevScreen =
    APP_SCREENS[(activeIdx - 1 + APP_SCREENS.length) % APP_SCREENS.length];
  const nextScreen = APP_SCREENS[(activeIdx + 1) % APP_SCREENS.length];

  return (
    <section
      id="app"
      className="lp-surface-gold relative scroll-mt-20 overflow-hidden pt-20 pb-24 sm:pt-24 sm:pb-28"
    >
      <div aria-hidden="true" className="lp-blockprint-dark pointer-events-none absolute inset-0" />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal className="text-center">
          <div className="inline-flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.16em] text-[#291d2c]">
            <span lang="hi" className="lp-font-deva text-base font-bold normal-case text-[#4a2d4b]">
              ऐप
            </span>
            <span aria-hidden="true">·</span>
            <span>The App</span>
          </div>

          <h2 className="lp-font-display mt-3 text-4xl font-extrabold uppercase leading-[0.94] tracking-tight text-[#291d2c] sm:text-5xl">
            See how{" "}
            <span className="bg-gradient-to-r from-[#4a2d4b] to-[#793f73] bg-clip-text text-transparent">
              simple
            </span>{" "}
            it is.
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm font-semibold text-[#291d2c]/85 sm:text-base">
            Real screens from the PgInfo platform—built for speed by PG owners and property managers.
          </p>

          {/* Interactive Screen Selector Pills for all 5 real screenshots */}
          <div
            role="tablist"
            aria-label="PgInfo App Screens"
            className="mt-7 flex flex-wrap items-center justify-center gap-2"
          >
            {APP_SCREENS.map((screen) => {
              const selected = screen.id === activeScreen.id;
              return (
                <button
                  key={screen.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveId(screen.id)}
                  className={`inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-xs font-extrabold uppercase tracking-[0.06em] transition-all ${
                    selected
                      ? "bg-[#362337] text-[#fcf9fc] shadow-lg ring-2 ring-[#362337]/30"
                      : "border border-[#291d2c]/20 bg-[#fcf9fc]/80 text-[#291d2c] hover:bg-[#fcf9fc]"
                  }`}
                >
                  <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{screen.label}</span>
                </button>
              );
            })}
          </div>
        </Reveal>

        {/* 3-Phone Showcase Stage (Center spotlight + 2 side clickable phones) */}
        <div className="mt-12 grid grid-cols-1 items-center gap-8 lg:grid-cols-3 lg:gap-6">
          {/* Left Phone */}
          <div className="hidden lg:flex lg:flex-col lg:items-center">
            <button
              type="button"
              onClick={() => setActiveId(prevScreen.id)}
              aria-label={`Preview ${prevScreen.label}`}
              className="group cursor-pointer text-center focus:outline-none"
            >
              <div className="scale-90 opacity-85 transition-all duration-300 group-hover:scale-95 group-hover:opacity-100">
                <PhoneMockup
                  src={prevScreen.src}
                  alt={prevScreen.alt}
                  tilt="left"
                  glowClassName="from-[#4a2d4b]/25 to-transparent"
                />
              </div>
              <h3 className="lp-font-display mt-4 text-lg font-extrabold uppercase text-[#291d2c]">
                {prevScreen.title}
              </h3>
              <p className="mx-auto mt-1 max-w-[230px] text-xs font-medium text-[#291d2c]/80">
                {prevScreen.caption}
              </p>
            </button>
          </div>

          {/* Center Spotlight Phone */}
          <div className="flex flex-col items-center text-center">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeScreen.id}
                initial={{ opacity: 0, scale: 0.96, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: -12 }}
                transition={{ duration: 0.3, ease: [0.2, 0.75, 0.25, 1] }}
                className="flex flex-col items-center"
              >
                <PhoneMockup
                  src={activeScreen.src}
                  alt={activeScreen.alt}
                  glowClassName="from-[#362337]/40 via-[#793f73]/25 to-transparent"
                />
                <div className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-[#362337] px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#fbbf24]">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{activeScreen.highlight}</span>
                </div>
                <h3 className="lp-font-display mt-3 text-xl font-extrabold uppercase text-[#291d2c] sm:text-2xl">
                  {activeScreen.title}
                </h3>
                <p className="mx-auto mt-1.5 max-w-xs text-sm font-medium text-[#291d2c]/85">
                  {activeScreen.caption}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Right Phone */}
          <div className="hidden lg:flex lg:flex-col lg:items-center">
            <button
              type="button"
              onClick={() => setActiveId(nextScreen.id)}
              aria-label={`Preview ${nextScreen.label}`}
              className="group cursor-pointer text-center focus:outline-none"
            >
              <div className="scale-90 opacity-85 transition-all duration-300 group-hover:scale-95 group-hover:opacity-100">
                <PhoneMockup
                  src={nextScreen.src}
                  alt={nextScreen.alt}
                  tilt="right"
                  glowClassName="from-[#4a2d4b]/25 to-transparent"
                />
              </div>
              <h3 className="lp-font-display mt-4 text-lg font-extrabold uppercase text-[#291d2c]">
                {nextScreen.title}
              </h3>
              <p className="mx-auto mt-1 max-w-[230px] text-xs font-medium text-[#291d2c]/80">
                {nextScreen.caption}
              </p>
            </button>
          </div>
        </div>
      </div>

      <TornDivider colorClass="text-[#3d253f]" />
    </section>
  );
}
