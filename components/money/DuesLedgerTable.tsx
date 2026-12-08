"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import * as Dialog from "@radix-ui/react-dialog";
import * as Dropdown from "@radix-ui/react-dropdown-menu";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowUpDown,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  MessageSquare,
  MessageSquarePlus,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { api, authStorage } from "@/lib/api/client";
import { usePropertyStore, useUiStore } from "@/lib/store";
import { useDebouncedValue } from "@/lib/use-debounced-value";
import { cn, formatDate, formatINR } from "@/lib/utils";
import KpiStrip, { type KpiStripItem } from "../layout/KpiStrip";
import DateRangePicker, { type DateRangeValue } from "../layout/DateRangePicker";
import { SmoothCollapse } from "../motion/MotionPrimitives";
import { QueryError, Skeleton } from "../layout/WorkspaceUI";
import BalanceActions from "./BalanceActions";
import ReminderBatchStatus from "../communications/ReminderBatchStatus";
import { useReminderBatch } from "../communications/useReminderBatch";

type DuesSort = "DATE_ASC" | "DATE_DESC" | "ROOM" | "AMOUNT_DESC" | "AMOUNT_ASC";
type DuesDefaulter = "ALL" | "RENT" | "OTHER";
type DueType = "RENT" | "SECURITY_DEPOSIT" | "ELECTRICITY" | "WIFI" | "MAINTENANCE" | "OTHER";

const DUE_TYPES: { value: DueType | ""; label: string }[] = [
  { value: "", label: "All Due Types" },
  { value: "RENT", label: "Rent" },
  { value: "SECURITY_DEPOSIT", label: "Security Deposit" },
  { value: "ELECTRICITY", label: "Electricity Meter" },
  { value: "WIFI", label: "Wi-Fi / Internet" },
  { value: "MAINTENANCE", label: "Maintenance" },
  { value: "OTHER", label: "Other / Mess / Joining" },
];

export default function DuesLedgerTable() {
  const { selectedPropertyId, activePropertyName } = usePropertyStore();
  const { setSelectedResidentForPayment } = useUiStore();
  const queryClient = useQueryClient();
  const propertyId = selectedPropertyId ?? undefined;
  const canRemind = ["OWNER", "ADMIN", "MANAGER"].includes(
    authStorage.getUser()?.activeOrganizationRole ?? ""
  );

  const [overviewOpen, setOverviewOpen] = useState(true);
  const [viewMode, setViewMode] = useState<"balances" | "billing">("balances");
  const [search, setSearch] = useState("");
  const term = useDebouncedValue(search.trim());
  const [kpiKey, setKpiKey] = useState<string | null>(null);
  const [dateRange, setDateRange] = useState<DateRangeValue>({
    preset: "ALL",
    startDate: "",
    endDate: "",
  });
  const [dueType, setDueType] = useState<DueType | "">("");
  const [defaulter, setDefaulter] = useState<DuesDefaulter>("ALL");
  const [sort, setSort] = useState<DuesSort>("DATE_ASC");
  const [billingStatus, setBillingStatus] = useState("");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [balanceId, setBalanceId] = useState("");
  const [bulkConfirmOpen, setBulkConfirmOpen] = useState(false);

  const tracker = useReminderBatch();

  const scope = JSON.stringify([propertyId, term, kpiKey, dateRange, dueType, defaulter, sort, billingStatus, viewMode]);
  const [pagination, setPagination] = useState({ scope: "", page: 1 });
  const page = pagination.scope === scope ? pagination.page : 1;

  // Cmd+F focuses search input
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "f") {
        e.preventDefault();
        document.getElementById("dues-search-input")?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const summary = useQuery({
    queryKey: ["money", "summary", propertyId],
    queryFn: ({ signal }) => api.money.summary(propertyId, signal),
  });

  // Map active KPI card to query filters
  const effectiveDate = kpiKey === "today" ? "TODAY" : dateRange.preset;
  const effectiveStartDate =
    kpiKey === "today" ? undefined : dateRange.preset === "CUSTOM" ? dateRange.startDate || undefined : undefined;
  const effectiveEndDate =
    kpiKey === "today" ? undefined : dateRange.preset === "CUSTOM" ? dateRange.endDate || undefined : undefined;
  const effectiveType: DueType | undefined =
    kpiKey === "rent" || kpiKey === "unpaidRent"
      ? "RENT"
      : kpiKey === "electricity"
        ? "ELECTRICITY"
        : kpiKey === "deposit"
          ? "SECURITY_DEPOSIT"
          : dueType || undefined;

  const duesQuery = useQuery({
    queryKey: ["money", "dues", propertyId, term, effectiveDate, effectiveStartDate, effectiveEndDate, effectiveType, defaulter, sort, page],
    queryFn: ({ signal }) =>
      api.money.dues(
        {
          propertyId,
          search: term,
          date: effectiveDate,
          startDate: effectiveStartDate,
          endDate: effectiveEndDate,
          type: effectiveType,
          defaulter,
          sort,
          page,
          limit: 25,
        },
        signal
      ),
    enabled: viewMode === "balances",
  });

  const billingQuery = useQuery({
    queryKey: ["billing", propertyId, billingStatus, page],
    queryFn: ({ signal }) =>
      api.billing.list({ propertyId, page, status: billingStatus, limit: 25 }, signal),
    enabled: viewMode === "billing",
  });

  const waive = useMutation({
    mutationFn: (dueId: string) => api.billing.cancel(dueId, "Manager waiver"),
    onSuccess() {
      toast.success("Due waived");
      for (const key of ["billing", "money", "dashboardMetrics", "dashboard"]) {
        void queryClient.invalidateQueries({ queryKey: [key] });
      }
    },
    onError(error) {
      toast.error(error.message);
    },
  });

  const s = summary.data;
  const kpiItems: KpiStripItem[] = [
    { key: "all", label: "All Dues", value: formatINR(s?.allDues ?? 0), tone: "danger" },
    { key: "current", label: "Current Dues", value: formatINR(s?.currentDues ?? 0), tone: "danger" },
    { key: "month", label: "This Month Dues", value: formatINR(s?.monthDues ?? 0), tone: "danger" },
    { key: "future", label: "Total Future Dues", value: formatINR(s?.futureDues ?? 0), tone: "warning" },
    { key: "rent", label: "Month Rent Dues", value: formatINR(s?.monthRentDues ?? 0), tone: "danger" },
    { key: "electricity", label: "Electricity Dues", value: formatINR(s?.monthElectricityDues ?? 0), tone: "warning" },
    { key: "deposit", label: "Deposit Dues", value: formatINR(s?.monthDepositDues ?? s?.unpaidDeposits ?? 0), tone: "primary" },
    { key: "overdue", label: "Overdue Dues", value: formatINR(s?.overdueDues ?? 0), tone: "danger" },
    { key: "today", label: "Today Dues", value: formatINR(s?.todayDues ?? 0), tone: "danger" },
    { key: "unpaidRent", label: "Total Unpaid Rent", value: formatINR(s?.unpaidRent ?? 0), tone: "danger" },
  ];

  const rows = duesQuery.data?.data ?? [];
  const totalAmount = s?.allDues ?? 0;

  return (
    <div className="space-y-4 pb-12">
      {/* Top Bar: Title + Search + Bulk Reminder */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setOverviewOpen((v) => !v)}
          className="inline-flex items-center gap-1.5 text-lg sm:text-xl font-bold text-slate-900 cursor-pointer"
        >
          <span>Dues Overview</span>
          {overviewOpen ? <ChevronUp className="h-4 w-4 text-slate-500" /> : <ChevronDown className="h-4 w-4 text-slate-500" />}
        </button>

        <div className="flex flex-wrap items-center gap-2.5 flex-1 justify-end">
          <label className="workspace-search max-w-xs sm:max-w-sm">
            <Search className="h-4 w-4" />
            <input
              id="dues-search-input"
              aria-label="Search tenants with dues"
              placeholder="Search tenants with dues..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <kbd className="hidden sm:inline rounded border border-slate-200 px-1.5 py-0.5 text-[10px] font-semibold text-slate-500">
              ⌘ F
            </kbd>
          </label>

          {canRemind && (
            <button
              type="button"
              disabled={tracker.active && !tracker.terminal}
              onClick={() => setBulkConfirmOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-700 hover:bg-emerald-100 transition cursor-pointer shrink-0"
            >
              <MessageSquare className="h-4 w-4" />
              <span>Whatsapp Bulk Reminder</span>
            </button>
          )}
        </div>
      </div>

      <ReminderBatchStatus tracker={tracker} />

      {/* Collapsible KPI Filter Strip */}
      <SmoothCollapse open={overviewOpen}>
        <KpiStrip
          items={kpiItems}
          activeKey={kpiKey}
          onSelect={(key) => setKpiKey(key === "all" ? null : key)}
        />
      </SmoothCollapse>

      {/* Result Count + View Toggle + Filter Pills */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="flex items-center gap-3">
          <p className="text-sm sm:text-base font-bold text-slate-900 tabular-nums">
            {formatINR(totalAmount)} <span className="text-slate-400 font-normal">/</span>{" "}
            {viewMode === "balances"
              ? `${duesQuery.data?.meta.total ?? 0} Results`
              : `${billingQuery.data?.meta.total ?? 0} Invoices`}
          </p>

          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-0.5">
            <button
              type="button"
              onClick={() => setViewMode("balances")}
              className={cn(
                "rounded-lg px-2.5 py-1 text-xs font-semibold transition cursor-pointer",
                viewMode === "balances" ? "bg-[var(--primary)] text-white" : "text-slate-600"
              )}
            >
              By Tenant
            </button>
            <button
              type="button"
              onClick={() => setViewMode("billing")}
              className={cn(
                "rounded-lg px-2.5 py-1 text-xs font-semibold transition cursor-pointer",
                viewMode === "billing" ? "bg-[var(--primary)] text-white" : "text-slate-600"
              )}
            >
              All Invoices
            </button>
          </div>
        </div>

        {viewMode === "balances" ? (
          <div className="flex flex-wrap items-center gap-2">
            {/* Date Range Filter with Presets + Custom Start/End Calendar */}
            <DateRangePicker
              ariaLabel="Date Range"
              value={dateRange}
              onChange={(next) => {
                if (kpiKey === "today") setKpiKey(null);
                setDateRange(next);
              }}
            />

            {/* Due Type Dropdown Menu matching ref-6.png */}
            <Dropdown.Root>
              <Dropdown.Trigger className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-slate-300 cursor-pointer">
                <span>{DUE_TYPES.find((t) => t.value === dueType)?.label ?? "Due Type"}</span>
                <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
              </Dropdown.Trigger>
              <Dropdown.Portal>
                <Dropdown.Content className="workspace-menu" align="end" sideOffset={6}>
                  {DUE_TYPES.map((t) => (
                    <Dropdown.Item
                      key={t.value || "ALL"}
                      onSelect={() => setDueType(t.value)}
                      className={cn(
                        "text-xs font-medium",
                        dueType === t.value && "bg-[var(--accent)] text-[var(--accent-foreground)] font-bold"
                      )}
                    >
                      {t.label}
                    </Dropdown.Item>
                  ))}
                </Dropdown.Content>
              </Dropdown.Portal>
            </Dropdown.Root>

            {/* Defaulter Type */}
            <select
              aria-label="Defaulter Type"
              value={defaulter}
              onChange={(e) => setDefaulter(e.target.value as DuesDefaulter)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-slate-300 cursor-pointer"
            >
              <option value="ALL">All Defaulters</option>
              <option value="RENT">Rent Defaulters</option>
              <option value="OTHER">Other Dues Only</option>
            </select>

            {/* Filters Drawer Button */}
            <button
              type="button"
              onClick={() => setFiltersOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Filters</span>
            </button>
          </div>
        ) : (
          <select
            aria-label="Billing Status"
            value={billingStatus}
            onChange={(e) => setBillingStatus(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 cursor-pointer"
          >
            <option value="">All Invoice Statuses</option>
            {["ISSUED", "DUE", "PARTIALLY_PAID", "OVERDUE", "PAID", "CANCELLED"].map((st) => (
              <option key={st} value={st}>{st.replaceAll("_", " ")}</option>
            ))}
          </select>
        )}
      </div>

      {/* Main Content */}
      {viewMode === "balances" ? (
        <>
          {duesQuery.isPending && <Skeleton count={5} />}
          {duesQuery.error && (
            <QueryError error={duesQuery.error} retry={() => void duesQuery.refetch()} />
          )}

          {duesQuery.isSuccess && rows.length === 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
              <p className="text-sm font-bold text-slate-800">No dues in this view</p>
              <p className="mt-1 text-xs text-slate-500">
                All settled — nothing pending for the selected filters.
              </p>
            </div>
          )}

          {rows.length > 0 && (
            <>
              {/* Desktop Table */}
              <div className="hidden lg:block rounded-2xl border border-slate-200/90 bg-white shadow-2xs overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-100 bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        <th className="py-3.5 px-5">Tenant</th>
                        <th className="py-3.5 px-5">
                          <button
                            type="button"
                            onClick={() => setSort("ROOM")}
                            className="inline-flex items-center gap-1 hover:text-slate-900 cursor-pointer"
                          >
                            Room <ArrowUpDown className="h-3 w-3" />
                          </button>
                        </th>
                        <th className="py-3.5 px-5">
                          <button
                            type="button"
                            onClick={() =>
                              setSort(sort === "AMOUNT_DESC" ? "AMOUNT_ASC" : "AMOUNT_DESC")
                            }
                            className="inline-flex items-center gap-1 hover:text-slate-900 cursor-pointer"
                          >
                            Amount <ArrowUpDown className="h-3 w-3" />
                          </button>
                        </th>
                        <th className="py-3.5 px-5">
                          <button
                            type="button"
                            onClick={() =>
                              setSort(sort === "DATE_ASC" ? "DATE_DESC" : "DATE_ASC")
                            }
                            className="inline-flex items-center gap-1 hover:text-slate-900 cursor-pointer"
                          >
                            Oldest Due Date <ArrowUpDown className="h-3 w-3" />
                          </button>
                        </th>
                        <th className="py-3.5 px-5">Overdue</th>
                        <th className="py-3.5 px-5 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {rows.map(({ id, resident, dueDate, overdueDays, outstanding }) => (
                        <tr key={id} className="hover:bg-[var(--secondary)]/35 transition">
                          <td className="py-3.5 px-5">
                            <div className="flex items-center gap-3">
                              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--accent-foreground)] text-xs font-bold">
                                {resident.firstName?.[0]?.toUpperCase() ?? "T"}
                              </span>
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <Link
                                    href={`/people/tenants/${id}`}
                                    className="font-bold text-slate-900 hover:text-[var(--primary)] hover:underline truncate"
                                  >
                                    {[resident.firstName, resident.lastName].filter(Boolean).join(" ")}
                                  </Link>
                                  <button
                                    type="button"
                                    title="Add remarks / discount"
                                    onClick={() => setBalanceId(id)}
                                    className="text-slate-400 hover:text-[var(--primary)] cursor-pointer"
                                  >
                                    <MessageSquarePlus className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                                <p className="text-xs text-slate-500">
                                  {resident.property?.name}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="py-3.5 px-5 font-medium text-slate-700">
                            {resident.room?.roomNumber ? `Room ${resident.room.roomNumber}` : "—"}
                          </td>
                          <td className="py-3.5 px-5 font-bold text-rose-600 tabular-nums">
                            {formatINR(outstanding)}
                          </td>
                          <td className="py-3.5 px-5 text-slate-700">{formatDate(dueDate)}</td>
                          <td className="py-3.5 px-5">
                            {overdueDays > 0 ? (
                              <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-700">
                                {overdueDays}d overdue
                              </span>
                            ) : (
                              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
                                Current
                              </span>
                            )}
                          </td>
                          <td className="py-3.5 px-5">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => setSelectedResidentForPayment({ ...resident, id })}
                                className="inline-flex items-center gap-1 text-xs font-bold text-[var(--primary)] hover:underline cursor-pointer px-2 py-1"
                              >
                                <span>Record</span>
                                <ExternalLink className="h-3 w-3" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setBalanceId(id)}
                                className="inline-flex items-center gap-1 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700 hover:bg-emerald-100 transition cursor-pointer"
                              >
                                <MessageSquare className="h-3.5 w-3.5" />
                                <span>Remind</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Mobile Card List */}
              <div className="grid gap-3 lg:hidden">
                {rows.map(({ id, resident, dueDate, overdueDays, outstanding }) => (
                  <div
                    key={id}
                    className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Link
                          href={`/people/tenants/${id}`}
                          className="text-sm font-bold text-slate-900"
                        >
                          {[resident.firstName, resident.lastName].filter(Boolean).join(" ")}
                        </Link>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {[resident.property?.name, resident.room?.roomNumber ? `Room ${resident.room.roomNumber}` : null]
                            .filter(Boolean)
                            .join(" · ")}
                        </p>
                      </div>
                      <strong className="text-base font-bold text-rose-600 tabular-nums">
                        {formatINR(outstanding)}
                      </strong>
                    </div>

                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span>Due {formatDate(dueDate)}</span>
                      {overdueDays > 0 && (
                        <span className="font-semibold text-rose-600">{overdueDays} days overdue</span>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setSelectedResidentForPayment({ ...resident, id })}
                        className="workspace-button primary !min-h-9 text-xs"
                      >
                        Record Payment
                      </button>
                      <button
                        type="button"
                        onClick={() => setBalanceId(id)}
                        className="workspace-button !min-h-9 text-xs"
                      >
                        Remind / Remarks
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {(page > 1 || duesQuery.data?.meta.hasMore) && (
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={page === 1}
                onClick={() => setPagination({ scope, page: page - 1 })}
                className="workspace-button"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={!duesQuery.data?.meta.hasMore}
                onClick={() => setPagination({ scope, page: page + 1 })}
                className="workspace-button"
              >
                Next
              </button>
            </div>
          )}
        </>
      ) : (
        /* Individual Billing Invoices Table */
        <div className="rounded-2xl border border-slate-200/90 bg-white shadow-2xs overflow-hidden">
          {billingQuery.isPending && <div className="p-5"><Skeleton count={4} /></div>}
          {billingQuery.error && (
            <div className="p-5">
              <QueryError error={billingQuery.error} retry={() => void billingQuery.refetch()} />
            </div>
          )}
          {billingQuery.isSuccess && (billingQuery.data.data.length === 0 ? (
            <p className="p-8 text-center text-sm text-slate-500">No invoices match this status.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="py-3.5 px-5">Tenant</th>
                    <th className="py-3.5 px-5">Category</th>
                    <th className="py-3.5 px-5">Due Date</th>
                    <th className="py-3.5 px-5">Balance</th>
                    <th className="py-3.5 px-5">Status</th>
                    <th className="py-3.5 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {billingQuery.data.data.map((due: any) => {
                    const balance = ["PAID", "CANCELLED", "DRAFT"].includes(due.status)
                      ? 0
                      : Math.max(0, due.amount - due.paidAmount);
                    return (
                      <tr key={due.id} className="hover:bg-slate-50/70 transition">
                        <td className="py-3.5 px-5 font-semibold text-slate-900">
                          {[due.resident?.firstName, due.resident?.lastName].filter(Boolean).join(" ") || "Resident"}
                        </td>
                        <td className="py-3.5 px-5 text-slate-600">{due.description || due.type.replaceAll("_", " ")}</td>
                        <td className="py-3.5 px-5 text-slate-600">{formatDate(due.dueDate)}</td>
                        <td className="py-3.5 px-5 font-bold tabular-nums text-slate-900">
                          {formatINR(balance)}
                        </td>
                        <td className="py-3.5 px-5">
                          <span className="workspace-tag">{due.status.replaceAll("_", " ")}</span>
                        </td>
                        <td className="py-3.5 px-5 text-right">
                          <div className="flex justify-end gap-2">
                            {balance > 0 && (
                              <>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setSelectedResidentForPayment({
                                      id: due.residentId,
                                      firstName: due.resident?.firstName ?? "Tenant",
                                      lastName: due.resident?.lastName,
                                      billingRecordId: due.id,
                                    })
                                  }
                                  className="text-xs font-bold text-[var(--primary)] hover:underline cursor-pointer"
                                >
                                  Record
                                </button>
                                <button
                                  type="button"
                                  disabled={waive.isPending}
                                  onClick={() => waive.mutate(due.id)}
                                  className="text-xs font-semibold text-rose-600 hover:underline cursor-pointer"
                                >
                                  Waive
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ))}
        </div>
      )}

      {/* Dues Filters Right Drawer */}
      <Dialog.Root open={filtersOpen} onOpenChange={setFiltersOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="workspace-overlay" />
          <Dialog.Content className="workspace-drawer fixed top-0 right-0 bottom-0 z-70 flex w-full sm:w-[400px] flex-col border-l border-slate-200 bg-white shadow-2xl outline-none">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <div>
                <Dialog.Title className="text-base font-bold text-slate-900">Dues Filters</Dialog.Title>
                <Dialog.Description className="text-xs text-slate-500">
                  Refine sorting, due category, and date window
                </Dialog.Description>
              </div>
              <Dialog.Close className="workspace-icon" aria-label="Close filters">
                <X className="h-4 w-4" />
              </Dialog.Close>
            </div>
            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Sort By</h3>
                <div className="space-y-1.5">
                  {[
                    ["DATE_ASC", "Oldest Due First"],
                    ["DATE_DESC", "Latest Due First"],
                    ["AMOUNT_DESC", "Highest Due First"],
                    ["AMOUNT_ASC", "Lowest Due First"],
                    ["ROOM", "Room Number"],
                  ].map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setSort(val as DuesSort)}
                      className={cn(
                        "flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs font-semibold cursor-pointer",
                        sort === val
                          ? "border-[var(--primary)] bg-[var(--accent)]/50 text-[var(--accent-foreground)]"
                          : "border-slate-200 text-slate-700"
                      )}
                    >
                      <span>{label}</span>
                      {sort === val && <span>✓</span>}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Due Category</h3>
                <div className="flex flex-wrap gap-1.5">
                  {DUE_TYPES.map((t) => (
                    <button
                      key={t.value || "ALL"}
                      type="button"
                      onClick={() => setDueType(t.value)}
                      className={cn(
                        "rounded-full px-3 py-1.5 text-xs font-semibold cursor-pointer",
                        dueType === t.value
                          ? "bg-[var(--primary)] text-white"
                          : "border border-slate-200 text-slate-700"
                      )}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="border-t border-slate-200 px-5 py-3.5 flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setKpiKey(null);
                  setDateRange({ preset: "ALL", startDate: "", endDate: "" });
                  setDueType("");
                  setDefaulter("ALL");
                  setSort("DATE_ASC");
                }}
                className="workspace-button flex-1"
              >
                Clear All
              </button>
              <button
                type="button"
                onClick={() => setFiltersOpen(false)}
                className="workspace-button primary flex-1"
              >
                Apply
              </button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      {/* Bulk WhatsApp Reminder Modal */}
      <Dialog.Root open={bulkConfirmOpen} onOpenChange={setBulkConfirmOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="workspace-overlay" />
          <Dialog.Content className="workspace-dialog !max-w-md">
            <Dialog.Title className="text-lg font-bold text-slate-900">Send Reminder</Dialog.Title>
            <Dialog.Description className="text-sm text-slate-600 mt-1">
              Queue WhatsApp rent reminders for all eligible tenants with pending dues in{" "}
              <strong>{propertyId ? activePropertyName : "All Properties"}</strong>.
            </Dialog.Description>
            <div className="mt-5 flex justify-end gap-2">
              <Dialog.Close className="workspace-button">Cancel</Dialog.Close>
              <button
                type="button"
                onClick={() => {
                  setBulkConfirmOpen(false);
                  tracker.start({ propertyId });
                }}
                className="workspace-button primary"
              >
                Send Reminders
              </button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      {balanceId && <BalanceActions id={balanceId} close={() => setBalanceId("")} />}
    </div>
  );
}
