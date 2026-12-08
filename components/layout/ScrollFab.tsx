"use client";

import { ChevronDown, ChevronUp } from "lucide-react";

export default function ScrollFab() {
  const scrollByAmount = (dir: -1 | 1) => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (dir === -1 && window.scrollY < 400) {
      window.scrollTo({ top: 0, behavior: reduce ? "instant" : "smooth" });
      return;
    }
    window.scrollBy({
      top: dir * Math.round(window.innerHeight * 0.72),
      behavior: reduce ? "instant" : "smooth",
    });
  };

  return (
    <div
      className="fixed right-4 bottom-20 lg:bottom-6 z-35 flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white/95 shadow-lg backdrop-blur-xs"
      aria-label="Page scroll controls"
    >
      <button
        type="button"
        onClick={() => scrollByAmount(-1)}
        aria-label="Scroll up"
        className="flex h-9 w-9 items-center justify-center text-slate-600 hover:bg-[var(--secondary)] hover:text-[var(--primary)] transition cursor-pointer border-b border-slate-200"
      >
        <ChevronUp className="h-4 w-4" />
      </button>
      <button
        type="button"
        onClick={() => scrollByAmount(1)}
        aria-label="Scroll down"
        className="flex h-9 w-9 items-center justify-center text-slate-600 hover:bg-[var(--secondary)] hover:text-[var(--primary)] transition cursor-pointer"
      >
        <ChevronDown className="h-4 w-4" />
      </button>
    </div>
  );
}
