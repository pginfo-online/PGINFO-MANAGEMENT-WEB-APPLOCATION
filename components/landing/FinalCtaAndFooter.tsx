"use client";

import Link from "next/link";
import { ArrowRight, Building2, LogIn, Mail, PhoneCall, Sparkles } from "lucide-react";
import PhoneMockup from "./PhoneMockup";
import { Reveal } from "./MotionPrimitives";
import { INDIA_CITIES } from "./landingData";

interface FinalCtaAndFooterProps {
  onOpenDemo: () => void;
}

export default function FinalCtaAndFooter({ onOpenDemo }: FinalCtaAndFooterProps) {
  return (
    <>
      {/* Final Conversion CTA Section matching pgmaster step_18_shot_5 */}
      <section className="lp-surface-plum relative overflow-hidden pt-20 pb-20 sm:pt-24 sm:pb-24">
        <div aria-hidden="true" className="lp-blockprint pointer-events-none absolute inset-0" />

        <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
            <Reveal>
              <div className="inline-flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.16em] text-[#f4e7f3]">
                <span lang="hi" className="lp-font-deva text-base font-bold normal-case text-[#fbbf24]">
                  चलिए शुरू करें
                </span>
                <span aria-hidden="true">·</span>
                <span>Let&apos;s Begin</span>
              </div>

              <h2 className="lp-font-display mt-3 text-4xl font-extrabold uppercase leading-[0.93] tracking-tight text-white sm:text-5xl lg:text-6xl">
                Try PgInfo <br />
                <span className="bg-gradient-to-r from-[#fbbf24] to-[#fde68a] bg-clip-text text-transparent">
                  For Your PG.
                </span>
              </h2>

              <div className="lp-rule-dots mt-6 max-w-lg text-white/30" aria-hidden="true" />

              <p className="mt-5 max-w-lg text-base text-[#f4e7f3]/90">
                Sign in to your PgInfo management workspace or book a personalized demo for your property portfolio today.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3.5">
                <Link
                  href="/login"
                  className="inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-[#f59e0b] to-[#fbbf24] px-6 py-3.5 text-xs font-extrabold uppercase tracking-[0.08em] text-[#291d2c] shadow-xl transition hover:-translate-y-0.5 hover:brightness-105"
                >
                  <LogIn className="h-4 w-4" aria-hidden="true" />
                  <span>Login to Dashboard</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>

                <button
                  type="button"
                  onClick={onOpenDemo}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/40 bg-white/12 px-6 py-3.5 text-xs font-extrabold uppercase tracking-[0.08em] text-white backdrop-blur-md transition hover:bg-white/20"
                >
                  <Sparkles className="h-3.5 w-3.5 text-[#fbbf24]" aria-hidden="true" />
                  <span>Book a Free Demo</span>
                </button>
              </div>

              <p className="mt-5 text-[11px] font-bold uppercase tracking-[0.12em] text-[#e6d2e5]/90">
                No credit card needed · Fast workspace setup · Built for Indian PG operators
              </p>
            </Reveal>

            <Reveal delay={0.12} className="flex justify-center">
              <PhoneMockup
                src="/assets/money.jpeg"
                alt="PgInfo money and collections view showing confirmed payments and instant receipts"
                tilt="right"
                glowClassName="from-[#fbbf24]/30 via-[#793f73]/30 to-transparent"
              />
            </Reveal>
          </div>
        </div>
      </section>

      {/* Deep Aubergine-Ink SEO Footer matching ui/ref-9 & ui/ref-10 */}
      <footer className="lp-surface-ink relative overflow-hidden pt-16 pb-10 text-[#f4e7f3]">
        <div aria-hidden="true" className="lp-blockprint pointer-events-none absolute inset-0" />

        <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <p lang="hi" className="lp-font-deva text-2xl font-bold text-[#fbbf24] sm:text-3xl">
              भारत के PG मालिकों के लिए, दिल से बनाया गया
            </p>
            <p className="mt-1 text-[11px] font-bold uppercase tracking-[0.18em] text-[#e6d2e5]/80">
              Made with heart, for India&apos;s PG &amp; Hostel owners
            </p>
          </div>

          <div className="lp-rule-dots text-white/20" aria-hidden="true" />

          <div className="mt-10 grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-[1.35fr_repeat(4,minmax(0,1fr))]">
            {/* Brand Summary */}
            <div>
              <Link
                href="/"
                className="inline-flex items-center gap-2.5 rounded-full bg-[#fcf9fc] px-4 py-2 text-[#291d2c] shadow-md"
              >
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-[#4a2d4b] to-[#793f73] text-white">
                  <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <span className="lp-font-display text-sm font-extrabold uppercase tracking-tight">
                  PgInfo
                </span>
              </Link>

              <p className="mt-4 max-w-xs text-sm leading-relaxed text-[#e6d2e5]/85">
                Production-grade PG, hostel, and co-living management software. Automate rent, AutoPay, tenant records, bed vacancy, complaints, and bank settlements in one workspace.
              </p>

              <div className="mt-5 space-y-2 text-xs text-[#e6d2e5]/90">
                <p className="flex items-center gap-2">
                  <PhoneCall className="h-3.5 w-3.5 text-[#fbbf24]" aria-hidden="true" />
                  <span>Guided Onboarding &amp; Support (Mon–Sat)</span>
                </p>
                <p className="flex items-center gap-2">
                  <Mail className="h-3.5 w-3.5 text-[#fbbf24]" aria-hidden="true" />
                  <span>support@pginfo.business</span>
                </p>
              </div>
            </div>

            {/* Product */}
            <div>
              <h3 className="text-[11px] font-extrabold uppercase tracking-[0.15em] text-[#fbbf24]">
                Platform
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#e6d2e5]">
                <li><a href="#features" className="hover:text-white">All Features</a></li>
                <li><a href="#app" className="hover:text-white">App Screens</a></li>
                <li><a href="#how-it-works" className="hover:text-white">How It Works</a></li>
                <li><a href="#compare" className="hover:text-white">Excel vs PgInfo</a></li>
                <li>
                  <button type="button" onClick={onOpenDemo} className="cursor-pointer hover:text-white">
                    Book a Free Demo
                  </button>
                </li>
              </ul>
            </div>

            {/* Workspace */}
            <div>
              <h3 className="text-[11px] font-extrabold uppercase tracking-[0.15em] text-[#fbbf24]">
                Workspace
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#e6d2e5]">
                <li><Link href="/login" className="hover:text-white">Owner Login</Link></li>
                <li><Link href="/signup" className="hover:text-white">Create Workspace</Link></li>
                <li><Link href="/home" className="hover:text-white">Dashboard Overview</Link></li>
                <li><Link href="/property/bed-availability" className="hover:text-white">Bed Availability</Link></li>
                <li><Link href="/money" className="hover:text-white">Rent &amp; Settlements</Link></li>
              </ul>
            </div>

            {/* Capabilities */}
            <div>
              <h3 className="text-[11px] font-extrabold uppercase tracking-[0.15em] text-[#fbbf24]">
                Capabilities
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#e6d2e5]">
                <li><Link href="/people/tenants" className="hover:text-white">Tenant Directory</Link></li>
                <li><Link href="/property/complaints" className="hover:text-white">Complaint Desk</Link></li>
                <li><Link href="/property/meters" className="hover:text-white">Electricity Meters</Link></li>
                <li><Link href="/whatsapp/tenants" className="hover:text-white">WhatsApp Reminders</Link></li>
                <li><Link href="/reports" className="hover:text-white">CSV Reports</Link></li>
              </ul>
            </div>

            {/* Resources */}
            <div>
              <h3 className="text-[11px] font-extrabold uppercase tracking-[0.15em] text-[#fbbf24]">
                Resources
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#e6d2e5]">
                <li><a href="#faq" className="hover:text-white">Operator FAQs</a></li>
                <li><Link href="/analytics" className="hover:text-white">Financial Analytics</Link></li>
                <li><Link href="/property/food" className="hover:text-white">Food Menu Planner</Link></li>
                <li><Link href="/settings" className="hover:text-white">Role Permissions</Link></li>
              </ul>
            </div>
          </div>

          <div className="lp-rule-dots mt-12 text-white/20" aria-hidden="true" />

          {/* City SEO Pill Cloud matching ui/ref-9 & ui/ref-10 */}
          <div className="mt-8">
            <p className="text-[11px] font-extrabold uppercase tracking-[0.15em] text-[#fbbf24]">
              PG &amp; Hostel Management Software Across India
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {INDIA_CITIES.map((city) => (
                <span
                  key={city}
                  className="rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-[#e6d2e5] transition hover:border-[#fbbf24]/50 hover:text-white"
                >
                  {city}
                </span>
              ))}
            </div>
          </div>

          <div className="lp-rule-dots mt-10 text-white/20" aria-hidden="true" />

          {/* Giant Brand Wordmark matching ui/ref-10 */}
          <div className="mt-8 select-none text-center">
            <p className="lp-font-display bg-gradient-to-r from-[#793f73] via-[#c78dc2] to-[#fbbf24] bg-clip-text text-[4.5rem] font-extrabold uppercase leading-none tracking-tight text-transparent sm:text-[7.5rem] lg:text-[10rem]">
              PGINFO
            </p>
          </div>

          <div className="mt-4 flex flex-col items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-[0.12em] text-[#e6d2e5]/70 sm:flex-row">
            <p>© {new Date().getFullYear()} PgInfo. All rights reserved.</p>
            <p>Built for PG &amp; Hostel Operators · Made in India</p>
          </div>
        </div>
      </footer>
    </>
  );
}
