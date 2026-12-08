"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  AlertTriangle,
  ArrowUpRight,
  BedDouble,
  Building2,
  CheckCircle2,
  IndianRupee,
  ShieldAlert,
  TrendingUp,
  Users,
} from "lucide-react";
import { api } from "@/lib/api/client";
import { usePropertyStore } from "@/lib/store";
import { cn, formatINR } from "@/lib/utils";
import { QueryError, Skeleton } from "../layout/WorkspaceUI";

const TABS = ["Bird's View", "Financials", "Occupancy", "Tenant", "Issues"] as const;
type Tab = (typeof TABS)[number];

const PERIODS = [
  { id: "month", label: "This Month" },
  { id: "prev", label: "Last Month" },
  { id: "fy", label: "Current FY" },
] as const;

export default function DetailedDashboardView() {
  const { selectedPropertyId, activePropertyName, setSelectedPropertyId } = usePropertyStore();
  const [tab, setTab] = useState<Tab>("Bird's View");
  const [period, setPeriod] = useState<"month" | "prev" | "fy">("month");
  const [finSubTab, setFinSubTab] = useState<"Dues" | "Collection" | "Expense">("Dues");
  const [combinedSummary, setCombinedSummary] = useState(true);
  const [occView, setOccView] = useState<"beds" | "units">("beds");

  const now = new Date();
  const currentMonth = now.getMonth() + 1;
  const currentYear = now.getFullYear();
  const prevMonth = currentMonth === 1 ? 12 : currentMonth - 1;
  const prevYear = currentMonth === 1 ? currentYear - 1 : currentYear;

  const periodQuery =
    period === "month"
      ? { month: currentMonth, year: currentYear }
      : period === "prev"
        ? { month: prevMonth, year: prevYear }
        : { month: currentMonth, year: currentYear, fy: "true" as const };

  const overview = useQuery({
    queryKey: ["dashboard", "analytics", selectedPropertyId, period, currentMonth, currentYear],
    queryFn: ({ signal }) =>
      api.dashboard.getOverview(selectedPropertyId ?? undefined, periodQuery, signal),
  });

  const data = overview.data;

  return (
    <div className="space-y-5 pb-14">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Analytics Dashboard
            </h1>
            <span className="rounded-full bg-[var(--accent)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--accent-foreground)]">
              Beta
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Live financial, occupancy, tenant & SLA insights for{" "}
            <strong className="text-slate-800">{activePropertyName}</strong>
          </p>
        </div>

        {/* Period Pills */}
        <div className="inline-flex rounded-2xl border border-slate-200 bg-white p-1 shadow-2xs">
          {PERIODS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setPeriod(p.id)}
              className={cn(
                "rounded-xl px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer",
                period === p.id
                  ? "bg-[var(--primary)] text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              )}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Analytics Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar rounded-2xl border border-slate-200/90 bg-white p-1.5 shadow-2xs">
        {TABS.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setTab(item)}
            className={cn(
              "shrink-0 rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold transition cursor-pointer",
              tab === item
                ? "bg-[var(--primary)] text-white shadow-xs"
                : "text-slate-600 hover:bg-[var(--secondary)] hover:text-slate-900"
            )}
          >
            {item}
          </button>
        ))}
      </div>

      {overview.isPending && <Skeleton layout="cards" count={4} />}
      {overview.error && (
        <QueryError error={overview.error} retry={() => void overview.refetch()} />
      )}

      {data && tab === "Bird's View" && (
        <div className="space-y-5">
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white px-4 py-3">
            <span className="text-xs sm:text-sm font-semibold text-slate-700">
              Show combined portfolio summary
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={combinedSummary}
              onClick={() => setCombinedSummary((v) => !v)}
              className={cn(
                "inline-flex h-6 w-11 items-center rounded-full p-0.5 transition-colors cursor-pointer",
                combinedSummary ? "bg-[var(--primary)] justify-end" : "bg-slate-200 justify-start"
              )}
            >
              <span className="h-5 w-5 rounded-full bg-white shadow-xs" />
            </button>
          </div>

          {combinedSummary && (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
              {[
                { label: "Total Properties", val: data.operational.totalProperties, icon: Building2 },
                { label: "Total Rooms", val: data.operational.totalRooms, icon: BedDouble },
                { label: "Occupancy Rate", val: `${data.operational.occupancyRate}%`, icon: TrendingUp },
                { label: "Occupied / Total Beds", val: `${data.operational.occupiedBeds}/${data.operational.totalBeds}`, icon: BedDouble },
                { label: "Active Tenants", val: data.operational.activeTenants ?? data.operational.currentResidents, icon: Users },
                { label: "Period Collected", val: formatINR(data.financial.monthCollectedPaise ?? data.financial.totalCollectedPaise, true), icon: IndianRupee },
                { label: "Outstanding Dues", val: formatINR(data.financial.outstandingBalancePaise, true), icon: AlertTriangle },
                { label: "Period Expenses", val: formatINR(data.financial.monthExpensesPaise ?? data.financial.totalExpensesPaise, true), icon: IndianRupee },
                { label: "Deposits Held", val: formatINR(data.financial.securityDepositsHeldPaise, true), icon: CheckCircle2 },
                { label: "Pending Complaints", val: data.operational.pendingComplaints, icon: ShieldAlert },
              ].map((m) => {
                const Icon = m.icon;
                return (
                  <div key={m.label} className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-slate-500">{m.label}</span>
                      <Icon className="h-4 w-4 text-[var(--primary)]" />
                    </div>
                    <p className="mt-2 text-xl font-bold text-slate-900 tabular-nums">{m.val}</p>
                  </div>
                );
              })}
            </div>
          )}

          {/* Per-property Cards */}
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {data.properties.map((prop) => {
              const occPct = prop.totalBeds > 0 ? Math.round((prop.occupiedBeds / prop.totalBeds) * 100) : 0;
              return (
                <div key={prop.id} className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs space-y-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h2 className="text-base font-bold text-slate-900">{prop.name}</h2>
                      <p className="text-xs text-slate-500">{prop.city} · {prop.type.replaceAll("_", " ")}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedPropertyId(prop.id, prop.name)}
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-2.5 py-1 text-xs font-semibold text-[var(--primary)] hover:bg-[var(--secondary)] transition cursor-pointer"
                    >
                      Focus <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-semibold mb-1.5">
                      <span className="text-slate-600">Occupancy ({occPct}%)</span>
                      <span className="tabular-nums text-slate-900">{prop.occupiedBeds}/{prop.totalBeds} beds</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div className="h-full rounded-full bg-[var(--primary)]" style={{ width: `${occPct}%` }} />
                    </div>
                  </div>

                  <dl className="grid grid-cols-2 gap-3 text-xs pt-2 border-t border-slate-100">
                    <div><dt className="text-slate-500">Active Tenants</dt><dd className="font-bold text-slate-900 mt-0.5 tabular-nums">{prop.activeTenants}</dd></div>
                    <div><dt className="text-slate-500">Current Bookings</dt><dd className="font-bold text-slate-900 mt-0.5 tabular-nums">{prop.currentBookings}</dd></div>
                    <div><dt className="text-slate-500">Pending Dues</dt><dd className="font-bold text-rose-600 mt-0.5 tabular-nums">{formatINR(prop.pendingDuesPaise, true)}</dd></div>
                    <div><dt className="text-slate-500">Month Collection</dt><dd className="font-bold text-emerald-600 mt-0.5 tabular-nums">{formatINR(prop.monthCollectedPaise, true)}</dd></div>
                  </dl>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {data && tab === "Financials" && (
        <div className="space-y-5">
          <div className="flex items-center gap-2">
            {(["Dues", "Collection", "Expense"] as const).map((sub) => (
              <button
                key={sub}
                type="button"
                onClick={() => setFinSubTab(sub)}
                className={cn(
                  "rounded-xl px-3.5 py-1.5 text-xs font-semibold border transition cursor-pointer",
                  finSubTab === sub
                    ? "border-[var(--primary)] bg-[var(--accent)] text-[var(--accent-foreground)]"
                    : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                )}
              >
                {sub}
              </button>
            ))}
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {finSubTab === "Dues" && [
              ["All Time Outstanding", formatINR(data.financial.outstandingBalancePaise), "/money/dues"],
              ["Current Dues", formatINR(data.financial.currentDuesPaise ?? 0), "/money/dues"],
              ["Overdue Dues", formatINR(data.financial.overdueDuesPaise ?? 0), "/money/dues"],
              ["Future Dues", formatINR(data.financial.futureDuesPaise ?? 0), "/money/dues"],
            ].map(([label, val, href]) => (
              <Link key={label} href={href} className="workspace-card interactive p-5">
                <span className="text-xs font-medium text-slate-500">{label}</span>
                <strong className="mt-2 block text-2xl font-bold tabular-nums text-rose-600">{val}</strong>
              </Link>
            ))}

            {finSubTab === "Collection" && [
              ["Today's Collection", formatINR(data.financial.todayCollectedPaise ?? 0), "/money/collection"],
              ["Period Collection", formatINR(data.financial.monthCollectedPaise ?? 0), "/money/collection"],
              ["Total Collected", formatINR(data.financial.totalCollectedPaise), "/money/collection"],
              ["Held Security Deposits", formatINR(data.financial.securityDepositsHeldPaise), "/money"],
            ].map(([label, val, href]) => (
              <Link key={label} href={href} className="workspace-card interactive p-5">
                <span className="text-xs font-medium text-slate-500">{label}</span>
                <strong className="mt-2 block text-2xl font-bold tabular-nums text-emerald-600">{val}</strong>
              </Link>
            ))}

            {finSubTab === "Expense" && [
              ["Period Expenses", formatINR(data.financial.monthExpensesPaise ?? 0), "/money/expense"],
              ["All-Time Expenses", formatINR(data.financial.totalExpensesPaise), "/money/expense"],
              ["Net Cashflow", formatINR(data.financial.netCashflowPaise), "/money"],
              ["Total Billed", formatINR(data.financial.totalBilledPaise), "/money/dues"],
            ].map(([label, val, href]) => (
              <Link key={label} href={href} className="workspace-card interactive p-5">
                <span className="text-xs font-medium text-slate-500">{label}</span>
                <strong className="mt-2 block text-2xl font-bold tabular-nums text-slate-900">{val}</strong>
              </Link>
            ))}
          </div>

          {/* Collection Mode Breakdown Chart */}
          <div className="grid gap-5 lg:grid-cols-2">
            <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs">
              <h3 className="text-sm font-bold text-slate-900 mb-4">
                Collection Breakdown by Mode
              </h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={(data.financial.collectionBreakdown ?? [])
                      .filter((r) => r.dimension === "Mode")
                      .map((r) => ({ name: r.label.replaceAll("_", " "), amount: Math.round(r.amountPaise / 100) }))}
                  >
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip formatter={(v: any) => `₹${Number(v).toLocaleString("en-IN")}`} />
                    <Bar dataKey="amount" fill="var(--primary)" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs">
              <h3 className="text-sm font-bold text-slate-900 mb-4">
                Property Revenue vs Dues
              </h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={data.properties.map((p) => ({
                      name: p.name,
                      Collected: Math.round(p.monthCollectedPaise / 100),
                      Dues: Math.round(p.pendingDuesPaise / 100),
                    }))}
                  >
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip formatter={(v: any) => `₹${Number(v).toLocaleString("en-IN")}`} />
                    <Bar dataKey="Collected" fill="#10b981" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="Dues" fill="#e11d48" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}

      {data && tab === "Occupancy" && (
        <div className="space-y-5">
          <div className="flex items-center justify-between gap-3">
            <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
              {(["beds", "units"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setOccView(m)}
                  className={cn(
                    "rounded-lg px-3 py-1 text-xs font-semibold capitalize transition cursor-pointer",
                    occView === m ? "bg-[var(--primary)] text-white" : "text-slate-600"
                  )}
                >
                  {m === "beds" ? "Bed View" : "Unit View"}
                </button>
              ))}
            </div>
            <Link href="/property/bed-availability" className="workspace-button">
              Open Occupancy Timeline →
            </Link>
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs">
              <h3 className="text-sm font-bold text-slate-900 mb-3">
                {occView === "beds" ? "Bed Utilization" : "Room Utilization"}
              </h3>
              <div className="h-64 flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={
                        occView === "beds"
                          ? [
                              { name: "Occupied", value: data.occupancyBreakdown.beds.occupied, color: "#10b981" },
                              { name: "Vacant", value: data.occupancyBreakdown.beds.vacant, color: "#f43f5e" },
                              { name: "Reserved", value: data.occupancyBreakdown.beds.reserved, color: "#f59e0b" },
                            ]
                          : [
                              { name: "Occupied", value: data.occupancyBreakdown.units.occupied, color: "#10b981" },
                              { name: "Vacant", value: data.occupancyBreakdown.units.vacant, color: "#f43f5e" },
                              { name: "Semi-Vacant", value: data.occupancyBreakdown.units.semiVacant, color: "#f59e0b" },
                            ]
                      }
                      dataKey="value"
                      nameKey="name"
                      innerRadius={55}
                      outerRadius={90}
                      paddingAngle={3}
                    >
                      {["#10b981", "#f43f5e", "#f59e0b"].map((c) => (
                        <Cell key={c} fill={c} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {[
                ["Occupancy Rate", `${occView === "beds" ? data.occupancyBreakdown.beds.occupancyRate : data.occupancyBreakdown.units.occupancyRate}%`],
                ["Total Capacity", occView === "beds" ? data.occupancyBreakdown.beds.total : data.occupancyBreakdown.units.total],
                ["Occupied", occView === "beds" ? data.occupancyBreakdown.beds.occupied : data.occupancyBreakdown.units.occupied],
                ["Vacant", occView === "beds" ? data.occupancyBreakdown.beds.vacant : data.occupancyBreakdown.units.vacant],
                ["Under Notice", occView === "beds" ? data.occupancyBreakdown.beds.underNotice : data.occupancyBreakdown.units.underNotice],
                ["Overbooked", occView === "beds" ? data.occupancyBreakdown.beds.overbooked : data.occupancyBreakdown.units.overbooked],
              ].map(([label, val]) => (
                <div key={String(label)} className="rounded-2xl border border-slate-200/90 bg-white p-4">
                  <span className="text-xs font-medium text-slate-500">{label}</span>
                  <strong className="mt-2 block text-2xl font-bold tabular-nums text-slate-900">{val}</strong>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {data && tab === "Tenant" && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            ["Active Tenants", data.operational.activeTenants ?? data.operational.currentResidents],
            ["On Notice Period", data.operational.noticePeriodTenants],
            ["Move-Ins (Period)", data.operational.periodMoveIns],
            ["Move-Outs (Period)", data.operational.periodMoveOuts],
            ["Current Bookings", data.operational.currentBookings],
            ["Active Leads", data.operational.activeLeads],
            ["Rent Defaulters", data.operational.rentDefaulters],
            ["KYC Pending", data.pendingTasks.tenantsWithoutIdProof],
            ["Without Agreement", data.pendingTasks.tenantsWithoutAgreement],
            ["Renewals Due (30d)", data.journey.tenants.renewalsDue],
          ].map(([label, val]) => (
            <div key={String(label)} className="rounded-2xl border border-slate-200/90 bg-white p-5">
              <span className="text-xs font-medium text-slate-500">{label}</span>
              <strong className="mt-2 block text-2xl font-bold tabular-nums text-slate-900">{val}</strong>
            </div>
          ))}
        </div>
      )}

      {data && tab === "Issues" && (
        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              ["Total Open Complaints", data.issuesOverview.totalOpen],
              ["Reported (Period)", data.operational.periodComplaintsCreated],
              ["Resolved (Period)", data.operational.periodComplaintsResolved],
              ["Pending Complaints", data.operational.pendingComplaints],
            ].map(([label, val]) => (
              <div key={String(label)} className="rounded-2xl border border-slate-200/90 bg-white p-5">
                <span className="text-xs font-medium text-slate-500">{label}</span>
                <strong className="mt-2 block text-2xl font-bold tabular-nums text-slate-900">{val}</strong>
              </div>
            ))}
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            <div className="rounded-2xl border border-slate-200/90 bg-white p-5">
              <h3 className="text-sm font-bold text-slate-900 mb-3">Open Issues by Category</h3>
              <div className="space-y-2.5">
                {data.issuesOverview.byCategory.length === 0 ? (
                  <p className="text-xs text-slate-500">No open issues.</p>
                ) : (
                  data.issuesOverview.byCategory.map((c) => (
                    <div key={c.label} className="flex items-center justify-between text-sm">
                      <span className="text-slate-600">{c.label}</span>
                      <span className="font-bold text-slate-900 tabular-nums">{c.count}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200/90 bg-white p-5">
              <h3 className="text-sm font-bold text-slate-900 mb-3">Open Issues by Status</h3>
              <div className="space-y-2.5">
                {data.issuesOverview.byStatus.length === 0 ? (
                  <p className="text-xs text-slate-500">No open issues.</p>
                ) : (
                  data.issuesOverview.byStatus.map((s) => (
                    <div key={s.label} className="flex items-center justify-between text-sm">
                      <span className="text-slate-600">{s.label.replaceAll("_", " ")}</span>
                      <span className="font-bold text-slate-900 tabular-nums">{s.count}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
