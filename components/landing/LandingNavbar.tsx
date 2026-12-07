"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Building2, LogIn, Menu, Sparkles, X } from "lucide-react";
import { authStorage } from "@/lib/api/client";

interface LandingNavbarProps {
  onOpenDemo: () => void;
}

const LEFT_LINKS = [
  { label: "Features", href: "#features" },
  { label: "App Preview", href: "#app" },
  { label: "How It Works", href: "#how-it-works" },
];

const RIGHT_LINKS = [
  { label: "Compare", href: "#compare" },
  { label: "FAQ", href: "#faq" },
];

function subscribeSession(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("pginfo-session", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("pginfo-session", callback);
  };
}

export default function LandingNavbar({ onOpenDemo }: LandingNavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const isLoggedIn = useSyncExternalStore(
    subscribeSession,
    () => Boolean(authStorage.getToken()),
    () => false,
  );

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled ? "py-2.5" : "py-4"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Left Navigation Pills (Desktop) */}
        <nav
          aria-label="Primary sections"
          className="hidden items-center gap-2 lg:flex"
        >
          {LEFT_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className={`rounded-full px-4 py-2 text-xs font-bold uppercase tracking-[0.06em] transition-all duration-200 ${
                scrolled
                  ? "border border-[#e2d6e2] bg-[#fcf9fc]/95 text-[#291d2c] shadow-sm backdrop-blur-md hover:border-[#703d70] hover:bg-[#ecddec]"
                  : "border border-white/25 bg-[#fcf9fc]/95 text-[#291d2c] shadow-md hover:-translate-y-0.5 hover:bg-white"
              }`}
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Center / Left Brand Pill */}
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 rounded-full border border-[#e2d6e2]/90 bg-[#fcf9fc]/95 px-4 py-2 shadow-lg backdrop-blur-md transition-transform hover:scale-[1.02]"
        >
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-[#4a2d4b] to-[#793f73] text-white shadow-inner">
            <Building2 className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="lp-font-display text-base font-extrabold tracking-tight text-[#291d2c]">
            PgInfo
          </span>
        </Link>

        {/* Right Utility Pills + Prominent Top-Right Login Button */}
        <div className="flex items-center gap-2">
          <div className="hidden items-center gap-2 xl:flex">
            {RIGHT_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="rounded-full border border-[#e2d6e2] bg-[#fcf9fc]/95 px-4 py-2 text-xs font-bold uppercase tracking-[0.06em] text-[#291d2c] shadow-sm backdrop-blur-md transition hover:-translate-y-0.5 hover:border-[#703d70] hover:bg-[#ecddec]"
              >
                {item.label}
              </a>
            ))}
          </div>

          <button
            type="button"
            onClick={onOpenDemo}
            className="hidden cursor-pointer items-center gap-1.5 rounded-full bg-gradient-to-r from-[#f59e0b] to-[#fbbf24] px-4 py-2 text-xs font-extrabold uppercase tracking-[0.06em] text-[#291d2c] shadow-md transition hover:-translate-y-0.5 hover:brightness-105 sm:inline-flex"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Book Free Demo</span>
          </button>

          {isLoggedIn && (
            <Link
              href="/home"
              className="hidden items-center gap-1.5 rounded-full border border-white/25 bg-[#362337] px-4 py-2 text-xs font-bold uppercase tracking-[0.06em] text-white shadow-md transition hover:-translate-y-0.5 hover:bg-[#4a2d4b] md:inline-flex"
            >
              <span>Dashboard</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          )}

          {/* Top-right Login Button */}
          <Link
            href="/login"
            id="navbar-login-btn"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-gradient-to-r from-[#4a2d4b] to-[#793f73] px-4 py-2 text-xs font-extrabold uppercase tracking-[0.07em] text-white shadow-lg transition hover:-translate-y-0.5 hover:from-[#362337] hover:to-[#703d70] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#fbbf24] sm:px-5"
          >
            <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Login</span>
          </Link>

          {/* Mobile Hamburger Menu Button */}
          <button
            type="button"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#e2d6e2] bg-[#fcf9fc]/95 text-[#291d2c] shadow-md backdrop-blur-md lg:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2, ease: [0.2, 0.75, 0.25, 1] }}
            className="mx-4 mt-2 rounded-2xl border border-[#e2d6e2] bg-[#fcf9fc]/98 p-4 shadow-2xl backdrop-blur-xl lg:hidden"
          >
            <nav aria-label="Mobile sections" className="grid gap-1.5">
              {[...LEFT_LINKS, ...RIGHT_LINKS].map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-3.5 py-2.5 text-sm font-bold text-[#291d2c] transition hover:bg-[#ecddec]"
                >
                  {item.label}
                </a>
              ))}
            </nav>
            <div className="mt-3 grid gap-2 border-t border-[#e2d6e2] pt-3">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenDemo();
                }}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#f59e0b] to-[#fbbf24] px-4 py-2.5 text-sm font-extrabold text-[#291d2c] shadow-sm"
              >
                <Sparkles className="h-4 w-4" />
                <span>Book a Free Demo</span>
              </button>
              <div className="grid grid-cols-2 gap-2">
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#4a2d4b] to-[#793f73] px-4 py-2.5 text-sm font-bold text-white"
                >
                  <LogIn className="h-4 w-4" />
                  <span>Login</span>
                </Link>
                <Link
                  href={isLoggedIn ? "/home" : "/signup"}
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#e2d6e2] bg-white px-4 py-2.5 text-sm font-bold text-[#291d2c]"
                >
                  <span>{isLoggedIn ? "Dashboard" : "Create Account"}</span>
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
