"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronRight, TrendingUp, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { SPRINGS } from "../motion/MotionPrimitives";

export interface KpiStripItem {
  key: string;
  label: string;
  value: string | number;
  tone?: "primary" | "success" | "danger" | "warning" | "neutral";
  filterable?: boolean;
}

export default function KpiStrip({
  items,
  activeKey,
  onSelect,
  analyticsHref = "/analytics",
  showAllToggle = true,
}: {
  items: KpiStripItem[];
  activeKey: string | null;
  onSelect: (key: string | null) => void;
  analyticsHref?: string;
  showAllToggle?: boolean;
}) {
  const toneClass: Record<NonNullable<KpiStripItem["tone"]>, string> = {
    primary: "text-[var(--primary)]",
    success: "text-emerald-600",
    danger: "text-rose-600",
    warning: "text-amber-600",
    neutral: "text-slate-900",
  };

  return (
    <div className="flex items-stretch gap-2.5 overflow-x-auto no-scrollbar py-1">
      {showAllToggle && (
        <motion.button
          type="button"
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.97 }}
          transition={SPRINGS.snappy}
          onClick={() => onSelect(null)}
          aria-pressed={!activeKey}
          className={cn(
            "flex min-w-[74px] shrink-0 flex-col items-center justify-center gap-2 rounded-2xl border p-3 transition-colors cursor-pointer",
            !activeKey
              ? "border-[var(--primary)] bg-[var(--accent)]/45 shadow-2xs"
              : "border-slate-200/90 bg-white hover:bg-slate-50"
          )}
        >
          <span
            className={cn(
              "inline-flex h-5 w-9 items-center rounded-full p-0.5 transition-colors",
              !activeKey ? "bg-[var(--primary)] justify-end" : "bg-slate-200 justify-start"
            )}
          >
            <motion.span
              layout
              transition={SPRINGS.snappy}
              className="h-4 w-4 rounded-full bg-white shadow-2xs"
            />
          </span>
          <span className="text-xs font-semibold text-slate-700">All</span>
        </motion.button>
      )}

      <Link
        href={analyticsHref}
        className="group flex min-w-[140px] shrink-0 flex-col justify-between rounded-2xl border border-slate-200/90 bg-gradient-to-br from-[var(--accent)]/70 via-white to-white p-3.5 transition hover:-translate-y-0.5 hover:border-[var(--workspace-selected)] hover:shadow-sm"
      >
        <TrendingUp className="h-4 w-4 text-[var(--primary)]" />
        <div className="mt-2 flex items-end justify-between gap-1">
          <span className="text-xs font-bold text-slate-800 leading-snug">
            View Analytics
            <br />
            Dashboard
          </span>
          <ChevronRight className="h-4 w-4 text-[var(--primary)] transition-transform group-hover:translate-x-0.5 shrink-0" />
        </div>
      </Link>

      {items.map((item) => {
        const isActive = activeKey === item.key;
        const canFilter = item.filterable !== false;
        return (
          <motion.button
            key={item.key}
            type="button"
            disabled={!canFilter}
            whileHover={canFilter ? { y: -2 } : undefined}
            whileTap={canFilter ? { scale: 0.98 } : undefined}
            transition={SPRINGS.snappy}
            onClick={() => {
              if (!canFilter) return;
              onSelect(isActive ? null : item.key);
            }}
            className={cn(
              "relative flex min-w-[132px] max-w-[175px] shrink-0 flex-col justify-between rounded-2xl border p-3.5 text-left transition-colors",
              canFilter && "cursor-pointer",
              isActive
                ? "border-[var(--primary)] bg-[var(--accent)]/35 ring-1 ring-[var(--primary)]/25 shadow-xs"
                : "border-slate-200/90 bg-white hover:border-slate-300 hover:shadow-2xs"
            )}
          >
            <AnimatePresence>
              {isActive && (
                <motion.span
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0, opacity: 0 }}
                  transition={SPRINGS.snappy}
                  aria-label="Clear filter"
                  className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-rose-600 text-white shadow-xs"
                >
                  <X className="h-3 w-3" />
                </motion.span>
              )}
            </AnimatePresence>
            <span className={cn("text-lg sm:text-xl font-bold tabular-nums", toneClass[item.tone ?? "neutral"])}>
              {item.value}
            </span>
            <span className="mt-1.5 text-[11px] font-medium text-slate-500 leading-tight">
              {item.label}
            </span>
          </motion.button>
        );
      })}
    </div>
  );
}
