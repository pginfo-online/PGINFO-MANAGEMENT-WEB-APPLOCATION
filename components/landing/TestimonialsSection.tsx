"use client";

import { BadgeCheck, Quote } from "lucide-react";
import { motion } from "framer-motion";
import { Reveal, TornDivider } from "./MotionPrimitives";
import { TESTIMONIALS } from "./landingData";

export default function TestimonialsSection() {
  return (
    <section className="lp-surface-ink relative overflow-hidden pt-20 pb-24 sm:pt-24 sm:pb-28">
      <div aria-hidden="true" className="lp-blockprint pointer-events-none absolute inset-0" />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal className="text-center">
          <div className="inline-flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.16em] text-[#e6d2e5]">
            <span lang="hi" className="lp-font-deva text-base font-bold normal-case text-[#fbbf24]">
              राय
            </span>
            <span aria-hidden="true">·</span>
            <span>Customer Reviews</span>
          </div>

          <h2 className="lp-font-display mt-3 text-4xl font-extrabold uppercase leading-[0.94] tracking-tight text-white sm:text-5xl">
            What PG Operators{" "}
            <span className="text-[#fbbf24]">Are Saying</span>
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-[#e6d2e5]/90 sm:text-base">
            Stories from hostel owners, PG operators, and co-living managers running daily operations on PgInfo.
          </p>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {TESTIMONIALS.map((item, idx) => {
            const cardStyle =
              item.variant === "gold"
                ? "lp-surface-gold text-[#291d2c]"
                : item.variant === "plum"
                  ? "lp-surface-plum text-white"
                  : "bg-[#fcf9fc] text-[#291d2c]";

            const quoteColor =
              item.variant === "gold"
                ? "text-[#291d2c]"
                : item.variant === "plum"
                  ? "text-[#fbbf24]"
                  : "text-[#703d70]";

            const subtextColor =
              item.variant === "plum" ? "text-[#e6d2e5]" : "text-[#685565]";

            const avatarStyle =
              item.variant === "gold"
                ? "bg-[#291d2c] text-[#fbbf24]"
                : item.variant === "plum"
                  ? "bg-[#fcf9fc] text-[#4a2d4b]"
                  : "bg-gradient-to-br from-[#4a2d4b] to-[#793f73] text-white";

            return (
              <Reveal key={item.name} delay={idx * 0.06}>
                <motion.article
                  whileHover={{ y: -4 }}
                  transition={{ type: "spring", stiffness: 280, damping: 22 }}
                  className={`flex h-full flex-col justify-between rounded-2xl p-6 shadow-xl ${cardStyle}`}
                >
                  <div>
                    <Quote className={`h-7 w-7 ${quoteColor}`} aria-hidden="true" />
                    <p className="mt-4 text-sm font-medium leading-relaxed sm:text-[15px]">
                      {item.quote}
                    </p>
                  </div>

                  <div className="mt-6">
                    <div
                      className={`lp-rule-dots ${
                        item.variant === "plum" ? "text-white/25" : "text-[#291d2c]/20"
                      }`}
                      aria-hidden="true"
                    />
                    <div className="mt-4 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span
                          className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${avatarStyle}`}
                        >
                          {item.initials}
                        </span>
                        <div>
                          <p className="text-xs font-extrabold uppercase tracking-wider">
                            {item.name}
                          </p>
                          <p className={`text-[11px] font-medium ${subtextColor}`}>
                            {item.role}
                          </p>
                        </div>
                      </div>
                      <BadgeCheck
                        className={`h-4 w-4 shrink-0 ${
                          item.variant === "plum" ? "text-[#fbbf24]" : "text-[#703d70]"
                        }`}
                        aria-hidden="true"
                      />
                    </div>
                  </div>
                </motion.article>
              </Reveal>
            );
          })}
        </div>
      </div>

      <TornDivider colorClass="text-[#fcf9fc]" />
    </section>
  );
}
