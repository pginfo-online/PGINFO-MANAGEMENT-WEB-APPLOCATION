"use client";

import React from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";

export const SPRINGS = {
  snappy: { type: "spring" as const, stiffness: 460, damping: 34, mass: 0.75 },
  drawer: { type: "spring" as const, stiffness: 360, damping: 36, mass: 0.85 },
  gentle: { type: "spring" as const, stiffness: 300, damping: 28, mass: 0.9 },
} as const;

export const EASE_SMOOTH = [0.22, 1, 0.36, 1] as const;

export function AppMotionConfig({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

export function SmoothCollapse({
  open,
  children,
  className,
}: {
  open: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <AnimatePresence initial={false}>
      {open && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.24, ease: EASE_SMOOTH }}
          style={{ overflow: "hidden" }}
          className={className}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function FadeSection({
  children,
  delay = 0,
  className,
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.26, delay, ease: EASE_SMOOTH }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
