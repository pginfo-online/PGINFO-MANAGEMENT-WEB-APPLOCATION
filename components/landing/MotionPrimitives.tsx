"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";

interface RevealProps {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}

export function Reveal({ children, delay = 0, className = "" }: RevealProps) {
  const reduceMotion = useReducedMotion();

  if (reduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.16 }}
      transition={{ duration: 0.5, delay, ease: [0.2, 0.75, 0.25, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface AnimatedCounterProps {
  value: number;
  suffix?: string;
  decimals?: number;
}

export function AnimatedCounter({
  value,
  suffix = "",
  decimals = 0,
}: AnimatedCounterProps) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const reduceMotion = useReducedMotion();
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    if (!inView || reduceMotion) {
      return;
    }

    let rafId = 0;
    const duration = 1100;
    const start = performance.now();

    function frame(now: number) {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(value * eased);
      if (progress < 1) {
        rafId = window.requestAnimationFrame(frame);
      } else {
        setDisplay(value);
      }
    }

    rafId = window.requestAnimationFrame(frame);
    return () => window.cancelAnimationFrame(rafId);
  }, [inView, reduceMotion, value]);

  const shownValue = !inView || reduceMotion ? value : display;
  const formatted =
    decimals > 0
      ? shownValue.toFixed(decimals)
      : Math.round(shownValue).toLocaleString("en-IN");

  return (
    <span ref={ref} className="tabular-nums">
      {formatted}
      {suffix}
    </span>
  );
}

export function TornDivider({ colorClass }: { colorClass: string }) {
  return (
    <svg
      viewBox="0 0 1440 36"
      preserveAspectRatio="none"
      aria-hidden="true"
      className={`lp-torn-divider absolute bottom-0 left-0 right-0 ${colorClass}`}
    >
      <path
        fill="currentColor"
        d="M0,24 L38,16 L76,26 L122,14 L168,25 L210,18 L256,28 L302,15 L350,24 L398,17 L446,27 L492,14 L540,25 L590,16 L640,26 L690,15 L742,27 L794,16 L844,25 L896,17 L946,26 L998,14 L1050,25 L1104,17 L1156,27 L1210,15 L1264,24 L1318,16 L1372,26 L1414,18 L1440,22 L1440,36 L0,36 Z"
      />
    </svg>
  );
}
