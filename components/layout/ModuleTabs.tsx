"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { SPRINGS } from "../motion/MotionPrimitives";

const links = {
  property: [
    ["Rooms", "/property/rooms"],
    ["Property Hub", "/property"],
    ["Timeline", "/property/bed-availability"],
    ["Food Menu", "/property/food"],
    ["Complaints", "/property/complaints"],
    ["Meters", "/property/meters"],
    ["Reviews", "/property/reviews"],
  ],
  people: [
    ["Tenants", "/people/tenants"],
    ["Add Tenant", "/people/tenants/addTenant"],
    ["Bookings", "/people/bookings"],
    ["Old Tenants", "/people/oldTenant"],
    ["Leads", "/people/leads"],
    ["Teams", "/people/team"],
  ],
  money: [
    ["Dues", "/money/dues"],
    ["Collections", "/money/collection"],
    ["Expenses", "/money/expense"],
    ["Dues Packages", "/money/dues-package"],
    ["Bank Accounts", "/money/banks"],
    ["Money Overview", "/money"],
    ["Reports", "/reports"],
  ],
};

export default function ModuleTabs({ module }: { module: keyof typeof links }) {
  const path = usePathname();
  return (
    <nav
      aria-label={`${module} views`}
      className="mb-4 flex items-center gap-1.5 overflow-x-auto no-scrollbar rounded-2xl border border-slate-200/90 bg-white p-1.5 shadow-2xs"
    >
      {links[module].map(([label, href]) => {
        const active =
          path === href ||
          (module === "people" && path === "/people" && href === "/people/tenants") ||
          (href !== "/property" &&
            href !== "/money" &&
            href !== "/people" &&
            path.startsWith(href + "/"));
        return (
          <Link
            href={href}
            key={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "relative shrink-0 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors",
              active
                ? "text-[var(--primary-foreground)]"
                : "text-slate-600 hover:bg-[var(--secondary)] hover:text-slate-900"
            )}
          >
            {active && (
              <motion.span
                layoutId={`module-tab-pill-${module}`}
                transition={SPRINGS.snappy}
                className="absolute inset-0 rounded-xl bg-[var(--primary)] shadow-xs"
              />
            )}
            <span className="relative z-10">{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
