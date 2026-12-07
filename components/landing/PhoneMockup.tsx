"use client";

import Image from "next/image";
import { motion } from "framer-motion";

interface PhoneMockupProps {
  src: string;
  alt: string;
  priority?: boolean;
  tilt?: "left" | "right" | "none";
  className?: string;
  glowClassName?: string;
}

export default function PhoneMockup({
  src,
  alt,
  priority = false,
  tilt = "none",
  className = "",
  glowClassName = "from-[#793f73]/40 via-[#f59e0b]/20 to-transparent",
}: PhoneMockupProps) {
  const rotateClass =
    tilt === "right"
      ? "lg:rotate-[2.5deg] lg:hover:rotate-0"
      : tilt === "left"
        ? "lg:-rotate-[2.5deg] lg:hover:rotate-0"
        : "";

  return (
    <motion.div
      whileHover={{ y: -6 }}
      transition={{ type: "spring", stiffness: 260, damping: 22 }}
      className={`relative mx-auto w-[250px] sm:w-[278px] select-none transition-transform duration-500 ${rotateClass} ${className}`}
    >
      {/* Ambient gradient aura */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -inset-5 rounded-[3rem] bg-gradient-to-br ${glowClassName} blur-2xl opacity-75`}
      />

      {/* Sleek metallic smartphone chassis */}
      <div className="relative rounded-[2.6rem] border-[5px] border-[#1f1323] bg-[#140d17] p-1.5 shadow-[0_32px_70px_-16px_rgba(20,10,24,0.65)] ring-1 ring-white/20">
        {/* Side hardware button accents */}
        <span
          aria-hidden="true"
          className="absolute -left-[7px] top-24 h-8 w-[3px] rounded-l bg-[#3a263f]"
        />
        <span
          aria-hidden="true"
          className="absolute -left-[7px] top-36 h-12 w-[3px] rounded-l bg-[#3a263f]"
        />
        <span
          aria-hidden="true"
          className="absolute -right-[7px] top-28 h-14 w-[3px] rounded-r bg-[#3a263f]"
        />

        {/* Inner screen viewport */}
        <div className="relative aspect-[716/1560] w-full overflow-hidden rounded-[2.15rem] bg-[#f8f4f8]">
          {/* Subtle dynamic island speaker notch */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-2 z-10 h-4 w-20 -translate-x-1/2 rounded-full bg-[#140d17]/90 shadow-inner"
          />

          <Image
            src={src}
            alt={alt}
            width={716}
            height={1600}
            priority={priority}
            sizes="(max-width: 640px) 250px, 278px"
            className="h-full w-full object-cover object-top"
          />

          {/* Subtle glass specular sheen */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white/[0.04] to-white/[0.12]"
          />
        </div>
      </div>
    </motion.div>
  );
}
