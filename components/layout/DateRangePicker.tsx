"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Calendar, ChevronDown, X } from "lucide-react";
import { cn, formatDate } from "@/lib/utils";

export type DatePresetKey =
  | "ALL"
  | "TODAY"
  | "YESTERDAY"
  | "7_DAYS"
  | "THIS_MONTH"
  | "30_DAYS"
  | "3_MONTHS"
  | "6_MONTHS"
  | "CUSTOM";

export interface DateRangeValue {
  preset: DatePresetKey;
  startDate: string; // YYYY-MM-DD or ""
  endDate: string;   // YYYY-MM-DD or ""
}

const PRESETS: { value: Exclude<DatePresetKey, "CUSTOM">; label: string }[] = [
  { value: "ALL", label: "All Dates" },
  { value: "TODAY", label: "Today" },
  { value: "YESTERDAY", label: "Yesterday" },
  { value: "7_DAYS", label: "Last 7 Days" },
  { value: "THIS_MONTH", label: "This Month" },
  { value: "30_DAYS", label: "Last 30 Days" },
  { value: "3_MONTHS", label: "Last 3 Months" },
  { value: "6_MONTHS", label: "Last 6 Months" },
];

function toIstDateKey(d: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(d);
}

/**
 * Resolves a preset key into concrete `[startDate, endDate]` ISO strings (`YYYY-MM-DD`).
 */
export function resolvePresetRange(preset: DatePresetKey): { startDate: string; endDate: string } {
  if (preset === "ALL" || preset === "CUSTOM") {
    return { startDate: "", endDate: "" };
  }
  const todayStr = toIstDateKey(new Date());
  const today = new Date(`${todayStr}T00:00:00Z`);

  if (preset === "TODAY") {
    return { startDate: todayStr, endDate: todayStr };
  }
  if (preset === "YESTERDAY") {
    const y = new Date(today);
    y.setUTCDate(y.getUTCDate() - 1);
    const s = y.toISOString().slice(0, 10);
    return { startDate: s, endDate: s };
  }
  if (preset === "7_DAYS") {
    const f = new Date(today);
    f.setUTCDate(f.getUTCDate() - 6);
    return { startDate: f.toISOString().slice(0, 10), endDate: todayStr };
  }
  if (preset === "THIS_MONTH") {
    const f = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), 1));
    return { startDate: f.toISOString().slice(0, 10), endDate: todayStr };
  }
  if (preset === "30_DAYS") {
    const f = new Date(today);
    f.setUTCDate(f.getUTCDate() - 29);
    return { startDate: f.toISOString().slice(0, 10), endDate: todayStr };
  }
  const monthsBack = preset === "3_MONTHS" ? 3 : 6;
  const targetMonth = today.getUTCMonth() - monthsBack;
  const year = today.getUTCFullYear();
  const lastDay = new Date(Date.UTC(year, targetMonth + 1, 0)).getUTCDate();
  const f = new Date(Date.UTC(year, targetMonth, Math.min(today.getUTCDate(), lastDay)));
  return { startDate: f.toISOString().slice(0, 10), endDate: todayStr };
}

interface DateRangePickerProps {
  value: DateRangeValue;
  onChange: (next: DateRangeValue) => void;
  ariaLabel?: string;
  align?: "left" | "right";
}

export default function DateRangePicker({
  value,
  onChange,
  ariaLabel = "Select Date Range",
  align = "right",
}: DateRangePickerProps) {
  const [open, setOpen] = useState(false);
  const [draftFrom, setDraftFrom] = useState(value.startDate);
  const [draftTo, setDraftTo] = useState(value.endDate);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    setDraftFrom(value.startDate);
    setDraftTo(value.endDate);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onPointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onPointerDown);
    };
  }, [open, value.startDate, value.endDate]);

  const triggerLabel = useMemo(() => {
    if (value.preset === "CUSTOM" || value.startDate || value.endDate) {
      if (value.preset !== "CUSTOM") {
        const match = PRESETS.find((p) => p.value === value.preset);
        if (match) return match.label;
      }
      if (value.startDate && value.endDate) {
        return `${formatDate(value.startDate)} – ${formatDate(value.endDate)}`;
      }
      if (value.startDate) return `From ${formatDate(value.startDate)}`;
      if (value.endDate) return `Until ${formatDate(value.endDate)}`;
    }
    return PRESETS.find((p) => p.value === value.preset)?.label ?? "All Dates";
  }, [value]);

  const isFiltered = value.preset !== "ALL" || Boolean(value.startDate) || Boolean(value.endDate);
  const invalidRange = Boolean(draftFrom && draftTo && draftFrom > draftTo);

  const handleSelectPreset = (preset: Exclude<DatePresetKey, "CUSTOM">) => {
    if (preset === "ALL") {
      onChange({ preset: "ALL", startDate: "", endDate: "" });
      setOpen(false);
      return;
    }
    const range = resolvePresetRange(preset);
    onChange({ preset, ...range });
    setOpen(false);
  };

  const handleApplyCustom = () => {
    if (invalidRange) return;
    if (!draftFrom && !draftTo) {
      onChange({ preset: "ALL", startDate: "", endDate: "" });
    } else {
      onChange({ preset: "CUSTOM", startDate: draftFrom, endDate: draftTo });
    }
    setOpen(false);
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-label={ariaLabel}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className={cn(
          "inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition cursor-pointer shadow-2xs",
          isFiltered
            ? "border-[var(--primary)] bg-[var(--accent)]/60 text-[var(--accent-foreground)]"
            : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
        )}
      >
        <Calendar className="h-3.5 w-3.5 shrink-0 opacity-75" />
        <span className="max-w-[190px] truncate">{triggerLabel}</span>
        <ChevronDown
          className={cn(
            "h-3.5 w-3.5 shrink-0 opacity-60 transition-transform duration-200",
            open && "rotate-180"
          )}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 460, damping: 32, mass: 0.7 }}
            className={cn(
              "z-50 mt-2 w-[320px] sm:w-[440px] rounded-2xl border border-slate-200 bg-white shadow-2xl overflow-hidden",
              "fixed left-4 right-4 bottom-20 mx-auto sm:absolute sm:bottom-auto sm:top-full",
              align === "right" ? "sm:right-0 sm:left-auto" : "sm:left-0 sm:right-auto"
            )}
          >
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-2.5 bg-slate-50/70">
              <span className="text-xs font-bold text-slate-800">Date Range</span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-200/60 hover:text-slate-700 cursor-pointer"
                aria-label="Close date range picker"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12">
              {/* Quick Presets */}
              <div className="sm:col-span-5 border-b sm:border-b-0 sm:border-r border-slate-100 p-2.5 grid grid-cols-2 sm:grid-cols-1 gap-1 bg-slate-50/40">
                {PRESETS.map((p) => {
                  const active = value.preset === p.value;
                  return (
                    <button
                      key={p.value}
                      type="button"
                      onClick={() => handleSelectPreset(p.value)}
                      className={cn(
                        "text-left rounded-lg px-2.5 py-1.5 text-xs font-semibold transition cursor-pointer",
                        active
                          ? "bg-[var(--primary)] text-white shadow-2xs"
                          : "text-slate-700 hover:bg-[var(--accent)]/60 hover:text-[var(--accent-foreground)]"
                      )}
                    >
                      {p.label}
                    </button>
                  );
                })}
              </div>

              {/* Custom Date Range Form */}
              <div className="sm:col-span-7 p-3.5 flex flex-col justify-between gap-3">
                <div className="space-y-3">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      Custom Date Range
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Pick start and end dates to filter records.
                    </p>
                  </div>

                  <div className="space-y-2.5">
                    <label className="block">
                      <span className="block text-[11px] font-semibold text-slate-600 mb-1">
                        From Date
                      </span>
                      <input
                        type="date"
                        aria-label="From Date"
                        value={draftFrom}
                        max={draftTo || undefined}
                        onChange={(e) => setDraftFrom(e.target.value)}
                        className="workspace-input !min-h-9 !py-1.5 !text-xs"
                      />
                    </label>
                    <label className="block">
                      <span className="block text-[11px] font-semibold text-slate-600 mb-1">
                        To Date
                      </span>
                      <input
                        type="date"
                        aria-label="To Date"
                        value={draftTo}
                        min={draftFrom || undefined}
                        onChange={(e) => setDraftTo(e.target.value)}
                        className="workspace-input !min-h-9 !py-1.5 !text-xs"
                      />
                    </label>
                  </div>

                  {invalidRange && (
                    <p className="text-[11px] font-semibold text-rose-600">
                      End date must be on or after start date.
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => {
                      setDraftFrom("");
                      setDraftTo("");
                      onChange({ preset: "ALL", startDate: "", endDate: "" });
                      setOpen(false);
                    }}
                    className="workspace-button flex-1 !min-h-8 text-xs"
                  >
                    Reset
                  </button>
                  <button
                    type="button"
                    disabled={invalidRange}
                    onClick={handleApplyCustom}
                    className="workspace-button primary flex-1 !min-h-8 text-xs disabled:opacity-45"
                  >
                    Apply Range
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
