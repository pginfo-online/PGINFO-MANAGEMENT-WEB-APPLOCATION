"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Plus, X } from "lucide-react";
import { Reveal, TornDivider } from "./MotionPrimitives";
import { FAQ_ITEMS } from "./landingData";

interface FaqSectionProps {
  onOpenDemo: () => void;
}

export default function FaqSection({ onOpenDemo }: FaqSectionProps) {
  const [openIndex, setOpenIndex] = useState<number>(0);

  return (
    <section
      id="faq"
      className="lp-surface-lavender relative scroll-mt-20 overflow-hidden pt-20 pb-24 sm:pt-24 sm:pb-28"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal className="text-center">
          <div className="inline-flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.16em] text-[#685565]">
            <span lang="hi" className="lp-font-deva text-base font-bold normal-case text-[#703d70]">
              सवाल
            </span>
            <span aria-hidden="true">·</span>
            <span>FAQ</span>
          </div>

          <h2 className="lp-font-display mt-3 text-4xl font-extrabold uppercase leading-[0.94] tracking-tight text-[#291d2c] sm:text-5xl">
            Questions Operators{" "}
            <span className="bg-gradient-to-r from-[#4a2d4b] to-[#793f73] bg-clip-text text-transparent">
              Ask Us
            </span>
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-[#685565] sm:text-base">
            Everything PG, hostel, and co-living owners want to know before switching to PgInfo.
          </p>
        </Reveal>

        {/* 2-Column Accordion Grid matching pgmaster step_18_shot_4 */}
        <div className="mt-10 grid grid-cols-1 gap-x-10 gap-y-2 md:grid-cols-2">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={item.question}
                className="border-b border-dashed border-[#bfa7bf] py-4"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                  className="flex w-full cursor-pointer items-start justify-between gap-3 text-left"
                >
                  <div className="flex items-start gap-3">
                    <span
                      lang="hi"
                      className={`lp-font-deva mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-colors ${
                        isOpen
                          ? "bg-[#4a2d4b] text-white"
                          : "bg-[#fcf9fc] text-[#623062] ring-1 ring-[#d7c6d7]"
                      }`}
                    >
                      {item.numeral}
                    </span>
                    <span className="text-sm font-bold text-[#291d2c] sm:text-base">
                      {item.question}
                    </span>
                  </div>
                  <span
                    className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-colors ${
                      isOpen
                        ? "bg-[#f59e0b] text-[#291d2c]"
                        : "bg-[#291d2c] text-white"
                    }`}
                    aria-hidden="true"
                  >
                    {isOpen ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.24, ease: [0.2, 0.75, 0.25, 1] }}
                      className="overflow-hidden"
                    >
                      <p className="pl-9 pr-4 pt-3 text-sm leading-relaxed text-[#685565]">
                        {item.answer}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

        {/* Bottom Plum Banner */}
        <Reveal delay={0.12}>
          <div className="lp-surface-plum mt-12 flex flex-col items-start justify-between gap-4 rounded-3xl px-6 py-6 shadow-xl sm:flex-row sm:items-center sm:px-8">
            <div>
              <h3 className="lp-font-display text-2xl font-extrabold uppercase tracking-tight text-white">
                Still have questions?
              </h3>
              <p className="mt-1 text-sm text-[#f4e7f3]/90">
                See PgInfo running on your own property workflow in a free guided walkthrough.
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenDemo}
              className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-full bg-gradient-to-r from-[#f59e0b] to-[#fbbf24] px-5 py-3 text-xs font-extrabold uppercase tracking-[0.08em] text-[#291d2c] shadow-md transition hover:-translate-y-0.5 hover:brightness-105"
            >
              <span>Book a Free Demo</span>
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#291d2c] text-[#fbbf24]">
                <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </span>
            </button>
          </div>
        </Reveal>
      </div>

      <TornDivider colorClass="text-[#3e2541]" />
    </section>
  );
}
