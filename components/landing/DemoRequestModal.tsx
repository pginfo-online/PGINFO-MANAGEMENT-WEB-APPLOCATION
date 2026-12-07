"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Building2, CheckCircle2, Sparkles, X } from "lucide-react";
import { PROPERTY_SEGMENTS, type PropertySegmentId } from "./landingData";

interface DemoRequestModalProps {
  open: boolean;
  onClose: () => void;
  segment: PropertySegmentId;
  onSegmentChange: (segment: PropertySegmentId) => void;
}

export default function DemoRequestModal({
  open,
  onClose,
  segment,
  onSegmentChange,
}: DemoRequestModalProps) {
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [beds, setBeds] = useState("");
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const digits = mobile.replace(/\D/g, "");
    const normalized =
      digits.length === 12 && digits.startsWith("91") ? digits.slice(2) : digits;

    if (name.trim().length < 2) {
      setError("Please enter your full name.");
      return;
    }
    if (!/^[6-9]\d{9}$/.test(normalized)) {
      setError("Enter a valid 10-digit Indian mobile number.");
      return;
    }
    setError("");
    setSubmitted(true);
  }

  function resetAndClose() {
    setSubmitted(false);
    setError("");
    onClose();
  }

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="demo-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={resetAndClose}
            className="fixed inset-0 bg-[#170e19]/75 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ duration: 0.22, ease: [0.2, 0.75, 0.25, 1] }}
            className="relative z-10 grid w-full max-w-2xl overflow-hidden rounded-3xl border border-[#e2d6e2] bg-[#fcf9fc] shadow-2xl md:grid-cols-[0.88fr_1.12fr]"
          >
            {/* Left Plum Highlight Panel */}
            <div className="lp-surface-plum relative hidden flex-col justify-between p-7 md:flex">
              <div aria-hidden="true" className="lp-blockprint pointer-events-none absolute inset-0" />
              <div className="relative">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15 text-[#fbbf24]">
                  <Building2 className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="lp-font-display mt-5 text-2xl font-extrabold uppercase leading-tight text-white">
                  See PgInfo on your own property.
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#f4e7f3]/90">
                  In 15 minutes, we&apos;ll walk you through AutoPay rent collection, bed availability, tenant KYC, and live CSV reports.
                </p>
              </div>

              <div className="relative space-y-2 border-t border-white/20 pt-4 text-xs font-semibold text-[#e6d2e5]">
                <p>✓ Free guided setup</p>
                <p>✓ Multi-branch workspace ready</p>
                <p>✓ Zero spam guarantee</p>
              </div>
            </div>

            {/* Right Form Panel */}
            <div className="relative p-6 sm:p-8">
              <button
                type="button"
                aria-label="Close demo dialog"
                onClick={resetAndClose}
                className="absolute right-4 top-4 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#e2d6e2] bg-white text-[#291d2c] transition hover:bg-[#f2eaf2]"
              >
                <X className="h-4 w-4" />
              </button>

              {submitted ? (
                <div className="flex flex-col items-start py-6">
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#e2eeed] text-[#175e4d]">
                    <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <h2
                    id="demo-modal-title"
                    className="lp-font-display mt-4 text-2xl font-extrabold uppercase text-[#291d2c]"
                  >
                    Demo Request Received
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#685565]">
                    Thank you, <strong className="text-[#291d2c]">{name}</strong>! Our onboarding team will reach out shortly on <strong className="text-[#291d2c]">+91 {mobile}</strong>. Want to explore immediately?
                  </p>
                  <div className="mt-6 flex flex-wrap gap-3">
                    <Link
                      href="/signup"
                      onClick={resetAndClose}
                      className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#4a2d4b] to-[#793f73] px-5 py-2.5 text-xs font-extrabold uppercase tracking-[0.08em] text-white shadow-md"
                    >
                      <span>Create Workspace Now</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                    <Link
                      href="/login"
                      onClick={resetAndClose}
                      className="inline-flex items-center gap-2 rounded-full border border-[#e2d6e2] bg-white px-5 py-2.5 text-xs font-extrabold uppercase tracking-[0.08em] text-[#291d2c]"
                    >
                      <span>Login</span>
                    </Link>
                  </div>
                </div>
              ) : (
                <>
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-[#ecddec] px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.1em] text-[#623062]">
                    <Sparkles className="h-3 w-3" aria-hidden="true" />
                    <span>Free 1-on-1 Walkthrough</span>
                  </div>
                  <h2
                    id="demo-modal-title"
                    className="lp-font-display mt-3 text-2xl font-extrabold uppercase tracking-tight text-[#291d2c]"
                  >
                    Book Your PgInfo Demo
                  </h2>
                  <p className="mt-1 text-xs text-[#685565]">
                    Start smart property management or jump straight into your workspace.
                  </p>

                  <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
                    <div>
                      <label
                        htmlFor="demo-name"
                        className="block text-xs font-bold text-[#291d2c]"
                      >
                        Your Name *
                      </label>
                      <input
                        id="demo-name"
                        type="text"
                        required
                        placeholder="e.g. Rajesh Kumar"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-[#c7b3c7] bg-white px-3.5 py-2.5 text-sm text-[#291d2c] outline-none transition focus:border-[#703d70] focus:ring-2 focus:ring-[#703d70]/25"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="demo-mobile"
                        className="block text-xs font-bold text-[#291d2c]"
                      >
                        Mobile Number *
                      </label>
                      <div className="mt-1 flex items-center rounded-xl border border-[#c7b3c7] bg-white px-3.5 focus-within:border-[#703d70] focus-within:ring-2 focus-within:ring-[#703d70]/25">
                        <span className="border-r border-[#e2d6e2] pr-2.5 text-xs font-bold text-[#685565]">
                          +91
                        </span>
                        <input
                          id="demo-mobile"
                          type="tel"
                          required
                          placeholder="10-digit mobile number"
                          value={mobile}
                          onChange={(e) => setMobile(e.target.value)}
                          className="w-full bg-transparent px-3 py-2.5 text-sm text-[#291d2c] outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label
                          htmlFor="demo-segment"
                          className="block text-xs font-bold text-[#291d2c]"
                        >
                          Property Type
                        </label>
                        <select
                          id="demo-segment"
                          value={segment}
                          onChange={(e) =>
                            onSegmentChange(e.target.value as PropertySegmentId)
                          }
                          className="mt-1 w-full rounded-xl border border-[#c7b3c7] bg-white px-3 py-2.5 text-sm text-[#291d2c] outline-none focus:border-[#703d70]"
                        >
                          {PROPERTY_SEGMENTS.map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="demo-beds"
                          className="block text-xs font-bold text-[#291d2c]"
                        >
                          Total Beds / Rooms
                        </label>
                        <input
                          id="demo-beds"
                          type="number"
                          min={1}
                          placeholder="e.g. 60"
                          value={beds}
                          onChange={(e) => setBeds(e.target.value)}
                          className="mt-1 w-full rounded-xl border border-[#c7b3c7] bg-white px-3.5 py-2.5 text-sm text-[#291d2c] outline-none focus:border-[#703d70]"
                        />
                      </div>
                    </div>

                    {error && (
                      <p role="alert" className="text-xs font-semibold text-[#a52548]">
                        {error}
                      </p>
                    )}

                    <button
                      type="submit"
                      className="mt-2 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#4a2d4b] to-[#793f73] px-5 py-3 text-xs font-extrabold uppercase tracking-[0.08em] text-white shadow-lg transition hover:brightness-110"
                    >
                      <span>Request Free Demo</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>

                    <div className="flex items-center justify-between pt-2 text-xs text-[#685565]">
                      <span>Already using PgInfo?</span>
                      <Link
                        href="/login"
                        onClick={resetAndClose}
                        className="font-bold text-[#703d70] hover:underline"
                      >
                        Login to Dashboard →
                      </Link>
                    </div>
                  </form>
                </>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
