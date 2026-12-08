"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import * as Dialog from "@radix-ui/react-dialog";
import {
  ArrowDownLeft,
  BarChart3,
  BedDouble,
  Building2,
  CalendarClock,
  ClipboardList,
  CreditCard,
  FileSpreadsheet,
  Gauge,
  Globe,
  Home,
  Landmark,
  LayoutGrid,
  LogOut,
  MessageCircle,
  MessageSquareWarning,
  Package,
  Receipt,
  Send,
  Settings,
  Star,
  UserCheck,
  UserPlus,
  Users,
  UserX,
  UtensilsCrossed,
  Wallet,
  X,
} from "lucide-react";
import { authActions } from "@/lib/api/client";
import { useUiStore } from "@/lib/store";
import { cn } from "@/lib/utils";

const PRIMARY_TABS = [
  { key: "home", label: "Home", href: "/home", icon: Home },
  { key: "money", label: "Money", href: "/money/dues", icon: Wallet },
  { key: "all", label: "All", href: null, icon: LayoutGrid },
  { key: "people", label: "People", href: "/people/tenants", icon: Users },
  { key: "property", label: "Property", href: "/property/rooms", icon: Building2 },
] as const;

export default function MobileBottomNav() {
  const path = usePathname();
  const {
    isMobileAllOpen,
    setMobileAllOpen,
    setReceivePaymentOpen,
    setAddRentDuesOpen,
    setAddExpenseOpen,
    setAddComplaintOpen,
    setAddRoomOpen,
    setAnnouncementsOpen,
  } = useUiStore();

  const isActive = (key: (typeof PRIMARY_TABS)[number]["key"]) => {
    if (key === "home") return path === "/home" || path === "/";
    if (key === "money") return path.startsWith("/money") || path.startsWith("/banks");
    if (key === "people") return path.startsWith("/people");
    if (key === "property") {
      return path.startsWith("/property") || path.startsWith("/listings");
    }
    if (key === "all") return isMobileAllOpen;
    return false;
  };

  const quickActions = [
    { label: "Add Tenant", icon: UserPlus, href: "/people/tenants/addTenant" },
    { label: "Record Payment", icon: ArrowDownLeft, run: () => setReceivePaymentOpen(true) },
    { label: "Add Dues", icon: Receipt, run: () => setAddRentDuesOpen(true) },
    { label: "Add Expense", icon: ClipboardList, run: () => setAddExpenseOpen(true) },
    { label: "Add Room", icon: BedDouble, run: () => setAddRoomOpen(true) },
    { label: "Add Complaint", icon: MessageSquareWarning, run: () => setAddComplaintOpen(true) },
    { label: "Announcement", icon: Send, run: () => setAnnouncementsOpen(true) },
  ];

  const moduleGroups = [
    {
      title: "Money",
      items: [
        { label: "Dues", href: "/money/dues", icon: Receipt },
        { label: "Collections", href: "/money/collection", icon: CreditCard },
        { label: "Expenses", href: "/money/expense", icon: ClipboardList },
        { label: "Dues Packages", href: "/money/dues-package", icon: Package },
        { label: "Bank Accounts", href: "/money/banks", icon: Landmark },
        { label: "Money Overview", href: "/money", icon: Wallet },
      ],
    },
    {
      title: "People",
      items: [
        { label: "Tenants", href: "/people/tenants", icon: Users },
        { label: "Add Tenant", href: "/people/tenants/addTenant", icon: UserPlus },
        { label: "Bookings", href: "/people/bookings", icon: CalendarClock },
        { label: "Old Tenants", href: "/people/oldTenant", icon: UserX },
        { label: "Leads", href: "/people/leads", icon: UserCheck },
        { label: "Teams", href: "/people/team", icon: Users },
      ],
    },
    {
      title: "Property & Operations",
      items: [
        { label: "Rooms", href: "/property/rooms", icon: BedDouble },
        { label: "Property Hub", href: "/property", icon: Building2 },
        { label: "Timeline", href: "/property/bed-availability", icon: CalendarClock },
        { label: "Food Menu", href: "/property/food", icon: UtensilsCrossed },
        { label: "Complaints", href: "/property/complaints", icon: MessageSquareWarning },
        { label: "Meters", href: "/property/meters", icon: Gauge },
        { label: "Reviews", href: "/property/reviews", icon: Star },
        { label: "Listings", href: "/listings", icon: Globe },
      ],
    },
    {
      title: "Insights & Workspace",
      items: [
        { label: "Dashboard Beta", href: "/analytics", icon: BarChart3 },
        { label: "Reports", href: "/reports", icon: FileSpreadsheet },
        { label: "WhatsApp", href: "/whatsapp/tenants", icon: MessageCircle },
        { label: "Settings", href: "/settings", icon: Settings },
      ],
    },
  ];

  return (
    <>
      {/* Bottom Navigation Bar: Home, Money, All, People, Property */}
      <nav
        aria-label="Mobile Bottom Navigation"
        className="app-bottom-nav fixed right-0 bottom-0 left-0 z-45 flex items-center justify-around border-t px-1 pt-1.5 pb-[calc(0.4rem+env(safe-area-inset-bottom))] shadow-[0_-4px_20px_rgba(41,29,44,0.08)] lg:hidden"
      >
        {PRIMARY_TABS.map(({ key, label, href, icon: Icon }) => {
          const active = isActive(key);
          const isCenter = key === "all";
          const content = (
            <div className="flex flex-col items-center justify-center gap-0.5">
              <span
                className={cn(
                  "flex items-center justify-center rounded-2xl transition-all duration-150",
                  isCenter
                    ? "h-9 w-12 bg-[var(--primary)] text-white shadow-sm"
                    : active
                      ? "h-7 w-11 bg-[var(--accent)] text-[var(--primary)]"
                      : "h-7 w-11 text-slate-500"
                )}
              >
                <Icon className={cn(isCenter ? "h-5 w-5" : "h-[19px] w-[19px]")} />
              </span>
              <span
                className={cn(
                  "text-[10px] font-semibold tracking-tight",
                  active || isCenter ? "text-[var(--primary)]" : "text-slate-500"
                )}
              >
                {label}
              </span>
            </div>
          );

          if (!href) {
            return (
              <button
                key={key}
                type="button"
                aria-expanded={isMobileAllOpen}
                onClick={() => setMobileAllOpen(true)}
                className="flex min-w-[3.5rem] flex-col items-center justify-center py-0.5 cursor-pointer"
              >
                {content}
              </button>
            );
          }

          return (
            <Link
              key={key}
              href={href}
              onClick={() => setMobileAllOpen(false)}
              aria-current={active ? "page" : undefined}
              className="flex min-w-[3.5rem] flex-col items-center justify-center py-0.5"
            >
              {content}
            </Link>
          );
        })}
      </nav>

      {/* "All" Full Module Sheet */}
      <Dialog.Root open={isMobileAllOpen} onOpenChange={setMobileAllOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="workspace-overlay lg:hidden" />
          <Dialog.Content className="sheet-bottom-enter fixed inset-x-0 bottom-0 top-14 z-70 flex flex-col rounded-t-3xl border-t border-slate-200 bg-white shadow-2xl outline-none lg:hidden">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <div>
                <Dialog.Title className="text-lg font-bold text-slate-900">
                  All Modules & Quick Actions
                </Dialog.Title>
                <Dialog.Description className="text-xs text-slate-500">
                  Jump to any tool or workflow
                </Dialog.Description>
              </div>
              <Dialog.Close
                aria-label="Close all modules"
                className="workspace-icon"
              >
                <X className="h-4 w-4" />
              </Dialog.Close>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-6 pb-10">
              {/* Quick Actions */}
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                  Quick Actions
                </h3>
                <div className="grid grid-cols-4 gap-2.5">
                  {quickActions.map((act) => {
                    const Icon = act.icon;
                    const inner = (
                      <>
                        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--accent)] text-[var(--accent-foreground)]">
                          <Icon className="h-5 w-5" />
                        </span>
                        <span className="text-[11px] font-semibold text-slate-700 text-center leading-tight">
                          {act.label}
                        </span>
                      </>
                    );
                    return act.href ? (
                      <Link
                        key={act.label}
                        href={act.href}
                        onClick={() => setMobileAllOpen(false)}
                        className="flex flex-col items-center gap-1.5 rounded-xl p-2 hover:bg-[var(--secondary)] transition"
                      >
                        {inner}
                      </Link>
                    ) : (
                      <button
                        key={act.label}
                        type="button"
                        onClick={() => {
                          setMobileAllOpen(false);
                          act.run?.();
                        }}
                        className="flex flex-col items-center gap-1.5 rounded-xl p-2 hover:bg-[var(--secondary)] transition cursor-pointer"
                      >
                        {inner}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Module Sections */}
              {moduleGroups.map((group) => (
                <div key={group.title}>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
                    {group.title}
                  </h3>
                  <div className="grid grid-cols-2 gap-2">
                    {group.items.map((item) => {
                      const Icon = item.icon;
                      const active = path === item.href;
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setMobileAllOpen(false)}
                          className={cn(
                            "flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-xs font-semibold transition",
                            active
                              ? "border-[var(--primary)] bg-[var(--accent)] text-[var(--accent-foreground)]"
                              : "border-slate-200 bg-white text-slate-800 hover:bg-slate-50"
                          )}
                        >
                          <Icon className="h-4 w-4 shrink-0 text-[var(--primary)]" />
                          <span className="truncate">{item.label}</span>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              ))}

              <button
                type="button"
                onClick={() => {
                  setMobileAllOpen(false);
                  void authActions.logout();
                }}
                className="flex w-full items-center justify-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 py-3 text-sm font-bold text-rose-700 cursor-pointer"
              >
                <LogOut className="h-4 w-4" /> Sign Out
              </button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
