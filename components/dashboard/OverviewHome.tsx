"use client";

import React, { useState } from "react";
import Link from "next/link";
import * as Dialog from "@radix-ui/react-dialog";
import { useQuery } from "@tanstack/react-query";
import { X } from "lucide-react";
import {
  ArrowDownLeft,
  BarChart3,
  BedDouble,
  Building2,
  CalendarClock,
  ChevronRight,
  ClipboardPlus,
  FileCheck2,
  FileSpreadsheet,
  Gauge,
  Globe,
  MessageCircle,
  MessageSquareWarning,
  Plus,
  Receipt,
  Send,
  Settings,
  ShieldAlert,
  TrendingUp,
  UserPlus,
  Users,
  UtensilsCrossed,
  Wallet,
} from "lucide-react";
import { api } from "@/lib/api/client";
import { usePropertyStore, useUiStore } from "@/lib/store";
import { formatINR } from "@/lib/utils";
import { QueryError, Skeleton } from "../layout/WorkspaceUI";
import {
  FinancialsAccordionCard,
  IssuesAndReportsRow,
  JourneyCard,
  OccupancyDonutCard,
  PropertyOverviewSection,
  TrustFooterBanner,
} from "./OverviewSections";

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

type PeriodMode = "live" | "previous" | "fy";

export default function OverviewHome() {
  const { selectedPropertyId, setSelectedPropertyId } = usePropertyStore();
  const ui = useUiStore();
  const [periodMode, setPeriodMode] = useState<PeriodMode>("live");
  const [showMoreActions, setShowMoreActions] = useState(false);
  const [actionsModalOpen, setActionsModalOpen] = useState(false);
  const [actionCategory, setActionCategory] = useState<"Most Used" | "People" | "Money" | "Property" | "Settings">("Most Used");
  const [showMoreShortcuts, setShowMoreShortcuts] = useState(false);

  const now = new Date();
  const currentMonth = now.getMonth() + 1;
  const currentYear = now.getFullYear();
  const prevMonth = currentMonth === 1 ? 12 : currentMonth - 1;
  const prevYear = currentMonth === 1 ? currentYear - 1 : currentYear;

  const periodQuery =
    periodMode === "live"
      ? undefined
      : periodMode === "previous"
        ? { month: prevMonth, year: prevYear }
        : { month: currentMonth, year: currentYear, fy: "true" as const };

  const overview = useQuery({
    queryKey: ["dashboardMetrics", "overview", selectedPropertyId, periodMode, currentMonth, currentYear],
    queryFn: ({ signal }) =>
      api.dashboard.getOverview(selectedPropertyId ?? undefined, periodQuery, signal),
  });

  const directory = useQuery({
    queryKey: ["properties", "picker", "", 1],
    queryFn: ({signal}) => api.properties.selector({page: 1, limit: 20}, signal),
    enabled: overview.isError && !selectedPropertyId, staleTime: 60_000,
  });
  const data = overview.data;
  const monthLabel = data
    ? MONTH_NAMES[(data.period.month - 1) % 12]
    : MONTH_NAMES[(currentMonth - 1) % 12];
  const periodLabel =
    periodMode === "live"
      ? "Live"
      : periodMode === "previous"
        ? monthLabel
        : "FY";

  type QuickActionItem = {
    name: string;
    icon: typeof UserPlus;
    href?: string;
    run?: () => void;
  };

  const quickActions: QuickActionItem[] = [
    { name: "Add Tenant", icon: UserPlus, href: "/people/tenants/addTenant" },
    { name: "Add Complaint", icon: MessageSquareWarning, run: () => ui.setAddComplaintOpen(true) },
    { name: "Collect Payment", icon: ArrowDownLeft, run: () => ui.setReceivePaymentOpen(true) },
    { name: "Send Announcement", icon: Send, run: () => ui.setAnnouncementsOpen(true) },
    { name: "Add Expense", icon: Receipt, run: () => ui.setAddExpenseOpen(true) },
    { name: "Add Dues", icon: ClipboardPlus, run: () => ui.setAddRentDuesOpen(true) },
  ];

  const extraActions: QuickActionItem[] = [
    { name: "Add Room", icon: BedDouble, run: () => ui.setAddRoomOpen(true) },
    { name: "Add Property", icon: Building2, run: () => ui.setAddPropertyOpen(true) },
    { name: "Add Staff", icon: Users, run: () => ui.setAddStaffOpen(true) },
  ];

  const shortcuts = [
    { name: "All Reports", icon: FileSpreadsheet, href: "/reports" },
    { name: "WhatsApp", icon: MessageCircle, href: "/whatsapp/tenants" },
    { name: "Food Menu", icon: UtensilsCrossed, href: "/property/food" },
    { name: "Property Settings", icon: Settings, href: "/settings" },
    { name: "Listings", icon: Globe, href: "/listings" },
    { name: "Bed Map", icon: CalendarClock, href: "/property/bed-availability" },
    { name: "Meters", icon: Gauge, href: "/property/meters" },
    { name: "Dues Packages", icon: Wallet, href: "/money/dues-package" },
  ];

  const extraShortcuts = [
    { name: "Bank Accounts", icon: Building2, href: "/money/banks" },
    { name: "Analytics", icon: BarChart3, href: "/analytics" },
    { name: "Team Access", icon: Users, href: "/people/team" },
  ];

  interface PendingTaskItem {
    title: string;
    subtitle: string;
    cta: string;
    href: string;
  }

  const pendingTaskItems: PendingTaskItem[] = data
    ? [
        ...(data.pendingTasks.tenantsWithoutIdProof > 0
          ? [
              {
                title: `${data.pendingTasks.tenantsWithoutIdProof} Tenants KYC Pending`,
                subtitle: "Verify the tenant's ID proof document",
                cta: "Verify Now",
                href: "/people/tenants?kyc=PENDING",
              },
            ]
          : []),
        ...(data.pendingTasks.tenantsWithoutAgreement > 0
          ? [
              {
                title: `${data.pendingTasks.tenantsWithoutAgreement} Tenants Without Agreement`,
                subtitle: "Upload or link signed rental agreement",
                cta: "Get Signed",
                href: "/people/tenants",
              },
            ]
          : []),
        ...(data.pendingTasks.pendingComplaints > 0
          ? [
              {
                title: `${data.pendingTasks.pendingComplaints} Active Complaints`,
                subtitle: "Review and resolve open maintenance requests",
                cta: "Review",
                href: "/property/complaints",
              },
            ]
          : []),
        ...(data.pendingTasks.rentDefaulters > 0
          ? [
              {
                title: `${data.pendingTasks.rentDefaulters} Rent Defaulters`,
                subtitle: "Send WhatsApp reminders or record payments",
                cta: "Collect Dues",
                href: "/money/dues",
              },
            ]
          : []),
      ]
    : [];

  return (
    <div className="space-y-5 pb-12">
      {/* 1. Top Overview Strip */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-1.5">
            <h1 className="text-lg sm:text-xl font-bold text-slate-900">Overview</h1>
            <span
              title="Real-time operational and financial snapshot"
              className="inline-flex h-4 w-4 items-center justify-center rounded-full border border-slate-300 text-[10px] font-semibold text-slate-500"
            >
              i
            </span>
          </div>
          <select
            aria-label="Overview timeframe"
            value={periodMode}
            onChange={(e) => setPeriodMode(e.target.value as PeriodMode)}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
          >
            <option value="live">Live</option>
            <option value="previous">Last Month</option>
            <option value="fy">Financial Year</option>
          </select>
        </div>

        {overview.isPending && <Skeleton layout="metrics" count={4} />}
        {overview.error && (
          <QueryError error={overview.error} retry={() => void overview.refetch()} />
        )}

        {data && (
          <div className="flex items-stretch gap-3 overflow-x-auto no-scrollbar pb-1">
            {/* Detailed Dashboard CTA Card */}
            <Link
              href="/analytics"
              className="group flex min-w-[146px] shrink-0 flex-col justify-between rounded-xl border border-slate-200 bg-gradient-to-br from-[var(--accent)] to-card p-3.5 transition hover:border-[var(--workspace-selected)] hover:shadow-sm"
            >
              <TrendingUp className="h-5 w-5 text-brand" />
              <div className="mt-4 flex items-end justify-between gap-1">
                <span className="text-xs font-bold text-slate-800 leading-snug">
                  View
                  <br />
                  Detailed
                  <br />
                  Dashboard
                </span>
                <ChevronRight className="h-4 w-4 text-brand transition-transform group-hover:translate-x-0.5 shrink-0" />
              </div>
            </Link>

            {[
              {
                label: "Today’s Collection",
                value: formatINR(data.financial.todayCollectedPaise ?? 0, true),
                href: "/money/collection",
                icon: ArrowDownLeft,
                badge: "bg-emerald-50 text-emerald-600",
              },
              {
                label: `${monthLabel} Collection`,
                value: formatINR(data.financial.monthCollectedPaise ?? 0, true),
                href: "/money/collection",
                icon: Wallet,
                badge: "bg-emerald-50 text-emerald-600",
              },
              {
                label: `${monthLabel} Dues`,
                value: formatINR(data.financial.monthOutstandingPaise ?? 0, true),
                href: "/money/dues",
                icon: Receipt,
                badge: "bg-[var(--accent)] text-[var(--primary)]",
              },
              {
                label: "All Time Dues",
                value: formatINR(data.financial.outstandingBalancePaise, true),
                href: "/money/dues",
                icon: FileCheck2,
                badge: "bg-[var(--accent)] text-[var(--primary)]",
              },
              {
                label: "Vacant Beds",
                value: String(data.operational.availableBeds),
                href: "/property/bed-availability",
                icon: BedDouble,
                badge: "bg-rose-50 text-rose-500",
              },
              {
                label: "Occupied Beds",
                value: String(data.operational.occupiedBeds),
                href: "/property/bed-availability",
                icon: BedDouble,
                badge: "bg-emerald-50 text-emerald-600",
              },
              {
                label: "Active Complaints",
                value: String(data.operational.pendingComplaints),
                href: "/property/complaints",
                icon: ShieldAlert,
                badge: "bg-amber-50 text-amber-600",
              },
            ].map(({ label, value, href, icon: Icon, badge }) => (
              <Link
                key={label}
                href={href}
                className="flex min-w-[148px] flex-1 shrink-0 flex-col justify-between rounded-xl border border-slate-200/90 bg-white p-3.5 transition hover:border-[var(--workspace-selected)] hover:shadow-sm"
              >
                <span className={`inline-flex h-8 w-8 items-center justify-center rounded-lg ${badge}`}>
                  <Icon className="h-4 w-4" />
                </span>
                <div className="mt-3">
                  <p className="text-lg sm:text-xl font-bold text-slate-900 tabular-nums break-words">
                    {value}
                  </p>
                  <p className="mt-0.5 text-[11px] font-medium text-slate-500">{label}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {!data && <section aria-label="Property overview" className="workspace-card p-4">
        <div className="flex items-center justify-between"><h2 className="font-semibold">Properties</h2>
          <button className="workspace-button" onClick={() => ui.setPropertySelectorOpen(true)}>Switch property</button></div>
        {!selectedPropertyId && directory.isLoading && <Skeleton count={2} />}
        {!selectedPropertyId && directory.isError && <QueryError error={directory.error} retry={() => void directory.refetch()} />}
        {!selectedPropertyId && <div className="mt-3 flex flex-wrap gap-2">{directory.data?.data.map(p =>
          <button className="workspace-button" key={p.id} onClick={() => setSelectedPropertyId(p.id, p.name)}>{p.name}</button>)}</div>}
      </section>}
      {/* 2. Property Overview */}
      {data && (
        <PropertyOverviewSection
          properties={data.properties}
          monthLabel={monthLabel}
          selectedPropertyId={selectedPropertyId}
          onSelectProperty={(id, name) =>
            setSelectedPropertyId(selectedPropertyId === id ? null : id, selectedPropertyId === id ? "All properties" : name)
          }
          onAddProperty={() => ui.setAddPropertyOpen(true)}
        />
      )}

      {/* 3. Quick Actions */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-6 shadow-xs">
        <h2 className="text-base sm:text-lg font-bold text-slate-900 mb-4">Quick Actions</h2>
        <div className="dashboard-shortcuts">
          {[...quickActions, ...(showMoreActions ? extraActions : [])].map(
            ({ name, icon: Icon, href, run }) => {
              const inner = (
                <>
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--accent-foreground)] transition-colors group-hover:bg-[var(--secondary)]">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="max-w-[5.2rem] text-center text-xs font-medium text-slate-700 leading-tight">
                    {name}
                  </span>
                </>
              );
              return href ? (
                <Link key={name} href={href} data-revealed={extraShortcuts.some((item) => item.name === name) || extraActions.some((item) => item.name === name) ? true : undefined} className="dashboard-shortcut group flex flex-col items-center gap-2">
                  {inner}
                </Link>
              ) : (
                <button
                  key={name}
                  type="button"
                  onClick={run}
                  data-revealed={extraActions.some((item) => item.name === name) || undefined}
                  className="dashboard-shortcut group flex flex-col items-center gap-2 cursor-pointer"
                >
                  {inner}
                </button>
              );
            },
          )}
          <button
            type="button"
            aria-expanded={actionsModalOpen}
            onClick={() => {
              setShowMoreActions((prev) => !prev);
              setActionsModalOpen(true);
            }}
            className="dashboard-shortcut group flex flex-col items-center gap-2 cursor-pointer"
          >
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 transition group-hover:bg-slate-50">
              <ChevronRight className="h-4 w-4" />
            </span>
            <span className="text-xs font-medium text-slate-700">
              View More
            </span>
          </button>
        </div>
      </section>

      {/* 4. Shortcuts */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-6 shadow-xs">
        <h2 className="text-base sm:text-lg font-bold text-slate-900 mb-4">Shortcuts</h2>
        <div className="dashboard-shortcuts">
          {[...shortcuts, ...(showMoreShortcuts ? extraShortcuts : [])].map(
            ({ name, icon: Icon, href }) => (
              <Link key={name} href={href} data-revealed={extraShortcuts.some((item) => item.name === name) || extraActions.some((item) => item.name === name) ? true : undefined} className="dashboard-shortcut group flex flex-col items-center gap-2">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--accent-foreground)] transition-colors group-hover:bg-[var(--secondary)]">
                  <Icon className="h-5 w-5" />
                </span>
                <span className="max-w-[5.2rem] text-center text-xs font-medium text-slate-700 leading-tight">
                  {name}
                </span>
              </Link>
            ),
          )}
          <button
            type="button"
            aria-expanded={showMoreShortcuts}
            onClick={() => setShowMoreShortcuts((prev) => !prev)}
            className="dashboard-shortcut group flex flex-col items-center gap-2 cursor-pointer"
          >
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 transition group-hover:bg-slate-50">
              {showMoreShortcuts ? <Plus className="h-4 w-4 rotate-45 transition" /> : <ChevronRight className="h-4 w-4" />}
            </span>
            <span className="text-xs font-medium text-slate-700">
              {showMoreShortcuts ? "Less" : "View More"}
            </span>
          </button>
        </div>
      </section>

      {/* 5. Pending Tasks & Occupancy */}
      {data && (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          {/* Pending Tasks */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-xs">
            <div className="flex items-center justify-between gap-3 mb-4">
              <h2 className="text-base sm:text-lg font-bold text-slate-900">Pending Tasks</h2>
              <Link
                href="/people/tenants"
                className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-slate-900"
              >
                <span>View All</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {pendingTaskItems.length === 0 ? (
              <div className="rounded-xl border border-dashed border-emerald-200 bg-emerald-50/60 p-6 text-center">
                <p className="text-sm font-semibold text-emerald-900">All caught up!</p>
                <p className="mt-1 text-xs text-emerald-700">
                  No pending KYC verifications, agreements, complaints, or overdue rent balances.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {pendingTaskItems.map((task) => (
                  <div
                    key={task.title}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-white p-3.5 hover:border-slate-300 transition"
                  >
                    <div className="flex items-start gap-3">
                      <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
                        <ShieldAlert className="h-4 w-4" />
                      </span>
                      <div>
                        <p className="text-sm font-bold text-slate-900">{task.title}</p>
                        <p className="mt-0.5 text-xs text-slate-500">{task.subtitle}</p>
                      </div>
                    </div>
                    <Link
                      href={task.href}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[var(--primary)] px-3.5 py-2 text-xs font-semibold text-white hover:opacity-90 transition shrink-0"
                    >
                      <span>{task.cta}</span>
                      <ChevronRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Occupancy */}
          <OccupancyDonutCard breakdown={data.occupancyBreakdown} periodLabel={periodLabel} />
        </div>
      )}

      {/* 6. Financials & Journey */}
      {data && (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          <FinancialsAccordionCard financial={data.financial} />
          <JourneyCard journey={data.journey} periodLabel={periodLabel} />
        </div>
      )}

      {/* 7. Issues Overview & Upcoming Reports */}
      {data && (
        <IssuesAndReportsRow issuesOverview={data.issuesOverview} periodLabel={periodLabel} />
      )}

      {/* 8. Footer Trust Banner */}
      <TrustFooterBanner />

      {/* "Your tasks, one tap away" Modal */}
      <Dialog.Root open={actionsModalOpen} onOpenChange={setActionsModalOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="workspace-overlay" />
          <Dialog.Content className="workspace-dialog !max-w-2xl">
            <div className="flex items-center justify-between gap-3 border-b border-slate-200 pb-4">
              <div>
                <Dialog.Title className="text-lg font-bold text-slate-900">
                  Your tasks, one tap away
                </Dialog.Title>
                <Dialog.Description className="text-xs text-slate-500 mt-0.5">
                  Launch any management workflow or navigate to a module.
                </Dialog.Description>
              </div>
              <Dialog.Close className="workspace-icon" aria-label="Close quick tasks">
                <X className="h-4 w-4" />
              </Dialog.Close>
            </div>

            <div className="mt-4 flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-2">
              {(["Most Used", "People", "Money", "Property", "Settings"] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActionCategory(cat)}
                  className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                    actionCategory === cat
                      ? "bg-[var(--primary)] text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-3">
              {(({
                "Most Used": [...quickActions, ...extraActions],
                People: [
                  { name: "Add Tenant", icon: UserPlus, href: "/people/tenants/addTenant" },
                  { name: "Tenants Directory", icon: Users, href: "/people/tenants" },
                  { name: "Bookings", icon: CalendarClock, href: "/people/bookings" },
                  { name: "Leads", icon: TrendingUp, href: "/people/leads" },
                  { name: "Team Members", icon: Users, href: "/people/team" },
                  { name: "Send Announcement", icon: Send, run: () => ui.setAnnouncementsOpen(true) },
                ],
                Money: [
                  { name: "Collect Payment", icon: ArrowDownLeft, run: () => ui.setReceivePaymentOpen(true) },
                  { name: "Add Dues", icon: ClipboardPlus, run: () => ui.setAddRentDuesOpen(true) },
                  { name: "Add Expense", icon: Receipt, run: () => ui.setAddExpenseOpen(true) },
                  { name: "Dues Ledger", icon: Receipt, href: "/money/dues" },
                  { name: "Collections", icon: Wallet, href: "/money/collection" },
                  { name: "Bank Accounts", icon: Building2, href: "/money/banks" },
                ],
                Property: [
                  { name: "Add Room", icon: BedDouble, run: () => ui.setAddRoomOpen(true) },
                  { name: "Add Property", icon: Building2, run: () => ui.setAddPropertyOpen(true) },
                  { name: "Rooms Inventory", icon: BedDouble, href: "/property/rooms" },
                  { name: "Bed Timeline", icon: CalendarClock, href: "/property/bed-availability" },
                  { name: "Add Complaint", icon: MessageSquareWarning, run: () => ui.setAddComplaintOpen(true) },
                  { name: "Food Menu", icon: UtensilsCrossed, href: "/property/food" },
                ],
                Settings: [
                  { name: "Property Settings", icon: Settings, href: "/settings" },
                  { name: "All Reports", icon: FileSpreadsheet, href: "/reports" },
                  { name: "Dues Packages", icon: Wallet, href: "/money/dues-package" },
                  { name: "WhatsApp", icon: MessageCircle, href: "/whatsapp/tenants" },
                  { name: "Listings", icon: Globe, href: "/listings" },
                ],
              } as Record<string, QuickActionItem[]>)[actionCategory]).map((item) => {
                const Icon = item.icon;
                const inner = (
                  <>
                    <span className="workspace-icon-tile rounded-full">
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="text-xs font-semibold text-slate-800">{item.name}</span>
                  </>
                );
                return item.href ? (
                  <Link
                    key={item.name}
                    href={item.href}
                    onClick={() => setActionsModalOpen(false)}
                    className="flex items-center gap-3 rounded-2xl border border-slate-200 p-3 hover:border-[var(--workspace-selected)] hover:bg-[var(--secondary)]/50 transition"
                  >
                    {inner}
                  </Link>
                ) : (
                  <button
                    key={item.name}
                    type="button"
                    onClick={() => {
                      setActionsModalOpen(false);
                      item.run?.();
                    }}
                    className="flex items-center gap-3 rounded-2xl border border-slate-200 p-3 text-left hover:border-[var(--workspace-selected)] hover:bg-[var(--secondary)]/50 transition cursor-pointer"
                  >
                    {inner}
                  </button>
                );
              })}
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
