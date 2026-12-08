"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  ChevronDown,
  LogOut,
  PlusSquare,
  Settings,
} from "lucide-react";
import { authActions } from "@/lib/api/client";
import { useUiStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { EASE_SMOOTH, SmoothCollapse } from "../motion/MotionPrimitives";
import { isGroupActive, isNavigationActive, sidebarNav } from "./navigation";

export default function Sidebar() {
  const path = usePathname();
  const [hovered, setHovered] = useState(false);
  const {
    setAddRentDuesOpen,
    setReceivePaymentOpen,
    setAddExpenseOpen,
    setAddComplaintOpen,
    setAddRoomOpen,
  } = useUiStore();
  const [quickAddOpen, setQuickAddOpen] = useState(false);

  return (
    <motion.aside
      initial={false}
      animate={{ width: hovered ? 244 : 68 }}
      transition={{ duration: 0.24, ease: EASE_SMOOTH }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => {
        setHovered(false);
        setQuickAddOpen(false);
      }}
      aria-label="Primary Sidebar"
      className={cn(
        "app-sidebar fixed left-0 top-[var(--app-header-height)] bottom-0 z-40 hidden lg:flex flex-col border-r select-none overflow-hidden",
        hovered && "shadow-2xl"
      )}
    >
      {/* Quick Add Trigger matching RentOK top icon */}
      <div className="px-2.5 pt-3 pb-2 border-b border-white/10">
        <button
          type="button"
          onClick={() => setQuickAddOpen((prev) => !prev)}
          className={cn(
            "flex w-full items-center gap-3 rounded-xl px-2.5 py-2.5 text-left text-xs font-semibold text-[var(--sidebar-ink)] hover:bg-[var(--sidebar-card)] transition cursor-pointer",
            quickAddOpen && "bg-[var(--sidebar-card)]"
          )}
          title="Quick Add"
        >
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-white/10 text-white">
            <PlusSquare className="h-4 w-4" />
          </span>
          <span
            className={cn(
              "whitespace-nowrap transition-opacity duration-200 flex-1",
              hovered ? "opacity-100" : "opacity-0 pointer-events-none"
            )}
          >
            Quick Create
          </span>
          {hovered && (
            <ChevronDown
              className={cn(
                "h-3.5 w-3.5 text-[var(--sidebar-muted)] transition-transform",
                quickAddOpen && "rotate-180"
              )}
            />
          )}
        </button>

        <SmoothCollapse open={hovered && quickAddOpen}>
          <div className="mt-1.5 space-y-1 rounded-xl bg-[var(--sidebar-card)]/80 p-1.5 text-xs">
            <Link
              href="/people/tenants/addTenant"
              className="block rounded-lg px-2.5 py-1.5 text-[var(--sidebar-ink)] hover:bg-white/10 transition"
            >
              + Add Tenant
            </Link>
            <button
              type="button"
              onClick={() => setReceivePaymentOpen(true)}
              className="block w-full text-left rounded-lg px-2.5 py-1.5 text-[var(--sidebar-ink)] hover:bg-white/10 transition cursor-pointer"
            >
              + Record Payment
            </button>
            <button
              type="button"
              onClick={() => setAddRentDuesOpen(true)}
              className="block w-full text-left rounded-lg px-2.5 py-1.5 text-[var(--sidebar-ink)] hover:bg-white/10 transition cursor-pointer"
            >
              + Add Dues
            </button>
            <button
              type="button"
              onClick={() => setAddExpenseOpen(true)}
              className="block w-full text-left rounded-lg px-2.5 py-1.5 text-[var(--sidebar-ink)] hover:bg-white/10 transition cursor-pointer"
            >
              + Add Expense
            </button>
            <button
              type="button"
              onClick={() => setAddRoomOpen(true)}
              className="block w-full text-left rounded-lg px-2.5 py-1.5 text-[var(--sidebar-ink)] hover:bg-white/10 transition cursor-pointer"
            >
              + Add Room
            </button>
            <button
              type="button"
              onClick={() => setAddComplaintOpen(true)}
              className="block w-full text-left rounded-lg px-2.5 py-1.5 text-[var(--sidebar-ink)] hover:bg-white/10 transition cursor-pointer"
            >
              + Add Complaint
            </button>
          </div>
        </SmoothCollapse>
      </div>

      {/* Scrollable Navigation Rail — Main Modules Only */}
      <nav aria-label="Workspace" className="flex-1 overflow-y-auto no-scrollbar px-2.5 py-3 space-y-1">
        {sidebarNav.map((group) => {
          const active = isGroupActive(path, group);
          const Icon = group.icon;

          return (
            <Link
              key={group.id}
              href={group.href}
              title={group.label}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex items-center gap-3 rounded-xl px-2.5 py-2.5 text-sm font-medium transition",
                active
                  ? "bg-[var(--primary)] text-white shadow-sm"
                  : "text-[var(--sidebar-muted)] hover:bg-[var(--sidebar-card)] hover:text-white"
              )}
            >
              <Icon className="h-5 w-5 shrink-0" />
              <span
                className={cn(
                  "truncate transition-opacity duration-200 flex-1",
                  hovered ? "opacity-100" : "opacity-0 pointer-events-none"
                )}
              >
                {group.label}
              </span>
              {hovered && group.badge && (
                <span className="rounded-full bg-white/15 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                  {group.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Bottom-Pinned Utilities */}
      <div className="border-t border-white/10 px-2.5 py-3 space-y-1">
        <Link
          href="/settings"
          title="Settings"
          aria-current={isNavigationActive(path, "/settings") ? "page" : undefined}
          className={cn(
            "flex items-center gap-3 rounded-xl px-2.5 py-2.5 text-sm font-medium transition",
            isNavigationActive(path, "/settings")
              ? "bg-[var(--primary)] text-white"
              : "text-[var(--sidebar-muted)] hover:bg-[var(--sidebar-card)] hover:text-white"
          )}
        >
          <Settings className="h-5 w-5 shrink-0" />
          <span
            className={cn(
              "truncate transition-opacity duration-200",
              hovered ? "opacity-100" : "opacity-0 pointer-events-none"
            )}
          >
            Settings
          </span>
        </Link>
        <button
          type="button"
          title="Sign Out"
          onClick={() => void authActions.logout()}
          className="flex w-full items-center gap-3 rounded-xl px-2.5 py-2.5 text-sm font-medium text-[var(--sidebar-muted)] hover:bg-rose-500/20 hover:text-rose-200 transition cursor-pointer"
        >
          <LogOut className="h-5 w-5 shrink-0" />
          <span
            className={cn(
              "truncate transition-opacity duration-200",
              hovered ? "opacity-100" : "opacity-0 pointer-events-none"
            )}
          >
            Sign Out
          </span>
        </button>
      </div>
    </motion.aside>
  );
}
