"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import * as Dialog from "@radix-ui/react-dialog";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowUpDown,
  ChevronDown,
  ChevronUp,
  Download,
  ExternalLink,
  FileWarning,
  MessageCircle,
  Phone,
  Plus,
  Search,
  Send,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { api, authStorage } from "@/lib/api/client";
import { usePropertyStore, useUiStore } from "@/lib/store";
import { useDebouncedValue } from "@/lib/use-debounced-value";
import { cn, formatDate, formatINR } from "@/lib/utils";
import BalanceActions from "../money/BalanceActions";
import ReminderBatchStatus from "../communications/ReminderBatchStatus";
import { useReminderBatch } from "../communications/useReminderBatch";
import KpiStrip, { type KpiStripItem } from "../layout/KpiStrip";
import { QueryError, Skeleton } from "../layout/WorkspaceUI";
import TenantQuickDrawer from "./TenantQuickDrawer";

const statuses = [
  ["", "Tenant Status"],
  ["ACTIVE", "Active"],
  ["NOTICE_PERIOD", "On Notice"],
  ["PENDING_MOVE_IN", "Expected"],
  ["MOVED_OUT", "Moved Out"],
  ["ARCHIVED", "Archived"],
];

type SortColumn = "name" | "room" | "rent" | "checkOutDate" | "dues" | "status";

export default function TenantDirectoryTable({ former = false }: { former?: boolean }) {
  const searchParams = useSearchParams();
  const initialKyc = !former && searchParams.get("kyc") === "PENDING" ? "PENDING" : "ALL";

  const { selectedPropertyId, activePropertyName } = usePropertyStore();
  const { setSelectedTenantForDue, setAnnouncementsOpen } = useUiStore();
  const [overviewOpen, setOverviewOpen] = useState(true);
  const [kpiKey, setKpiKey] = useState<string | null>(initialKyc === "PENDING" ? "kycPending" : null);
  const [quickTenantId, setQuickTenantId] = useState<string | null>(null);
  const [balanceId, setBalanceId] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState(former ? "MOVED_OUT" : "");
  const [kycStatus, setKycStatus] = useState(initialKyc);
  const [evictionStatus, setEvictionStatus] = useState("ALL");
  const [moveInPreset, setMoveInPreset] = useState("ALL");
  const [createdAtPreset, setCreatedAtPreset] = useState("ALL");
  const [sortBy, setSortBy] = useState<SortColumn | undefined>(undefined);
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [pagination, setPagination] = useState({ scope: "", page: 1 });
  const term = useDebouncedValue(search.trim());

  const scope = JSON.stringify([
    selectedPropertyId,
    term,
    status,
    kycStatus,
    evictionStatus,
    moveInPreset,
    createdAtPreset,
    sortBy,
    sortOrder,
  ]);
  const page = pagination.scope === scope ? pagination.page : 1;
  const selectionScope = JSON.stringify([scope, page]);
  const [selection, setSelection] = useState<{ scope: string; ids: string[] }>({
    scope: "",
    ids: [],
  });
  const [confirmation, setConfirmation] = useState<string[]>();
  const selected = selection.scope === selectionScope ? selection.ids : [];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "f") {
        e.preventDefault();
        document.getElementById("tenants-search-input")?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function select(id: string, checked: boolean) {
    setSelection({
      scope: selectionScope,
      ids: checked ? [...selected, id] : selected.filter((item) => item !== id),
    });
  }

  const overviewQuery = useQuery({
    queryKey: ["dashboardMetrics", "overview", selectedPropertyId, "tenants-strip"],
    queryFn: ({ signal }) =>
      api.dashboard.getOverview(selectedPropertyId ?? undefined, undefined, signal),
    enabled: !former,
  });

  const residents = useQuery({
    queryKey: [
      "residents",
      selectedPropertyId,
      term,
      status,
      kycStatus,
      evictionStatus,
      moveInPreset,
      createdAtPreset,
      sortBy,
      sortOrder,
      page,
    ],
    queryFn: () =>
      api.residents.list({
        propertyId: selectedPropertyId ?? undefined,
        search: term,
        status,
        kycStatus: kycStatus !== "ALL" ? kycStatus : undefined,
        evictionStatus: evictionStatus !== "ALL" ? evictionStatus : undefined,
        moveInPreset: moveInPreset !== "ALL" ? moveInPreset : undefined,
        createdAtPreset: createdAtPreset !== "ALL" ? createdAtPreset : undefined,
        sortBy,
        sortOrder: sortBy ? sortOrder : undefined,
        page,
        limit: 24,
      }),
  });

  const rows = residents.data?.data ?? [];
  const selectableIds = rows
    .filter((t) => !former && ["ACTIVE", "NOTICE_PERIOD"].includes(t.status))
    .map((t) => t.id as string);
  const allSelected =
    selectableIds.length > 0 && selectableIds.every((id) => selected.includes(id));

  const toggleSelectAll = (checked: boolean) => {
    setSelection({
      scope: selectionScope,
      ids: checked ? selectableIds : [],
    });
  };

  const handleSort = (column: SortColumn) => {
    if (sortBy === column) {
      setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(column);
      setSortOrder("asc");
    }
  };

  const resetFilters = () => {
    setSearch("");
    setKpiKey(null);
    setStatus(former ? "MOVED_OUT" : "");
    setKycStatus("ALL");
    setEvictionStatus("ALL");
    setMoveInPreset("ALL");
    setCreatedAtPreset("ALL");
    setSortBy(undefined);
    setSortOrder("asc");
  };

  const handleKpiSelect = (key: string | null) => {
    setKpiKey(key);
    setStatus("");
    setKycStatus("ALL");
    setEvictionStatus("ALL");
    setMoveInPreset("ALL");
    if (key === "active") setStatus("ACTIVE");
    else if (key === "notice") setStatus("NOTICE_PERIOD");
    else if (key === "joining") setStatus("PENDING_MOVE_IN");
    else if (key === "newTenants") setMoveInPreset("THIS_MONTH");
    else if (key === "kycPending") setKycStatus("PENDING");
  };

  const canRemind = ["OWNER", "ADMIN", "MANAGER"].includes(
    authStorage.getUser()?.activeOrganizationRole ?? ""
  );

  const reminders = useReminderBatch();

  const report = useMutation({
    mutationFn: () =>
      api.reports.download("residents", { propertyId: selectedPropertyId ?? undefined }),
    onSuccess(csv) {
      const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
      const link = document.createElement("a");
      link.href = url;
      link.download = "residents.csv";
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    },
    onError: (error) => toast.error(error.message),
  });

  function sendReminder(kind: "rent" | "autopay") {
    const scopeLabel = selected.length ? `${selected.length} selected tenants` : activePropertyName;
    if (
      confirm(
        `Send ${kind === "autopay" ? "autopay" : "rent payment"} reminders for ${scopeLabel}?`
      )
    ) {
      reminders.start({
        kind,
        propertyId: selectedPropertyId ?? undefined,
        residentIds: selected.length ? selected : undefined,
      });
    }
  }

  const getTenantStatusBadge = (tenant: any) => {
    if (!former && !tenant.idProofUrl) {
      return {
        label: "Document Not Uploaded",
        tone: "bg-slate-100 text-slate-700 border-slate-200",
      };
    }
    if (!former && !tenant.agreementUrl) {
      return {
        label: "Agreement Pending",
        tone: "bg-amber-50 text-amber-800 border-amber-200",
      };
    }
    if (tenant.status === "NOTICE_PERIOD") {
      return {
        label: "On Notice",
        tone: "bg-orange-50 text-orange-700 border-orange-200",
      };
    }
    if (tenant.status === "PENDING_MOVE_IN") {
      return {
        label: "Joining Request",
        tone: "bg-[var(--accent)] text-[var(--accent-foreground)] border-[var(--border)]",
      };
    }
    if (tenant.status === "MOVED_OUT") {
      return {
        label: "Moved Out",
        tone: "bg-slate-100 text-slate-700 border-slate-200",
      };
    }
    return {
      label: statuses.find(([value]) => value === tenant.status)?.[1] ?? tenant.status,
      tone: "bg-emerald-50 text-emerald-700 border-emerald-200",
    };
  };

  const ov = overviewQuery.data;
  const kpiItems: KpiStripItem[] = former
    ? [
        { key: "movedOut", label: "Former Tenants", value: residents.data?.meta.total ?? 0, tone: "neutral" },
      ]
    : [
        { key: "active", label: "Total Active Tenants", value: ov?.operational.activeTenants ?? residents.data?.meta.total ?? 0, tone: "primary" },
        { key: "newTenants", label: "New Tenants (Month)", value: ov?.operational.periodMoveIns ?? 0, tone: "success" },
        { key: "notice", label: "Under Notice", value: ov?.operational.noticePeriodTenants ?? 0, tone: "warning" },
        { key: "joining", label: "Joining Requests", value: ov?.operational.upcomingMoveIns ?? 0, tone: "primary" },
        { key: "kycPending", label: "KYC Pending", value: ov?.pendingTasks.tenantsWithoutIdProof ?? 0, tone: "danger" },
        { key: "noAgreement", label: "Without Agreement", value: ov?.pendingTasks.tenantsWithoutAgreement ?? 0, tone: "warning", filterable: false },
        { key: "defaulters", label: "Rent Defaulters", value: ov?.operational.rentDefaulters ?? 0, tone: "danger", filterable: false },
      ];

  const hasActiveFilters =
    Boolean(search) ||
    (former ? status !== "MOVED_OUT" : Boolean(status)) ||
    kycStatus !== "ALL" ||
    evictionStatus !== "ALL" ||
    moveInPreset !== "ALL" ||
    createdAtPreset !== "ALL";

  return (
    <div className="space-y-4 pb-12">
      {/* Top Bar matching ref-3.png */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setOverviewOpen((v) => !v)}
          className="inline-flex items-center gap-1.5 text-lg sm:text-xl font-bold text-slate-900 cursor-pointer"
        >
          <span>{former ? "Old Tenants Overview" : "Tenants Overview"}</span>
          {overviewOpen ? (
            <ChevronUp className="h-4 w-4 text-slate-500" />
          ) : (
            <ChevronDown className="h-4 w-4 text-slate-500" />
          )}
        </button>

        <div className="flex flex-wrap items-center gap-2 flex-1 justify-end">
          <label className="workspace-search max-w-xs sm:max-w-sm">
            <Search className="h-4 w-4" />
            <input
              id="tenants-search-input"
              aria-label="Search your tenants"
              placeholder="Search your tenants..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <kbd className="hidden sm:inline rounded border border-slate-200 px-1.5 py-0.5 text-[10px] font-semibold text-slate-500">
              ⌘ F
            </kbd>
          </label>

          {!former && (
            <>
              <button
                type="button"
                onClick={() => setAnnouncementsOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-[var(--primary)] hover:bg-[var(--secondary)] transition cursor-pointer"
              >
                <Send className="h-3.5 w-3.5" />
                <span>Announcements</span>
              </button>
              <Link
                href="/people/tenants/addTenant"
                className="workspace-button primary"
              >
                <Plus className="h-4 w-4" />
                <span>Add Tenant</span>
              </Link>
            </>
          )}
        </div>
      </div>

      {/* KPI Filter Strip */}
      {overviewOpen && !former && (
        <KpiStrip
          items={kpiItems}
          activeKey={kpiKey}
          onSelect={handleKpiSelect}
        />
      )}

      {/* Results & Filters Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="flex flex-wrap items-center gap-2.5">
          <p className="text-sm sm:text-base font-bold text-slate-900 tabular-nums">
            {residents.data?.meta.total ?? 0} Results
          </p>

          {!former && canRemind && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={reminders.active && !reminders.terminal}
                onClick={() => sendReminder("rent")}
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 transition cursor-pointer"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                <span>Rent Reminders</span>
              </button>
              <button
                type="button"
                onClick={() => report.mutate()}
                disabled={report.isPending}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                <span>CSV</span>
              </button>
            </div>
          )}

          {selected.length > 0 && (
            <button
              type="button"
              onClick={() => setConfirmation(selected)}
              className="rounded-xl bg-rose-600 px-3 py-1 text-xs font-bold text-white hover:bg-rose-700 transition cursor-pointer"
            >
              Move out ({selected.length})
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="KYC Status"
            value={kycStatus}
            onChange={(e) => setKycStatus(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 cursor-pointer"
          >
            <option value="ALL">KYC Status</option>
            <option value="UPLOADED">KYC Uploaded</option>
            <option value="PENDING">KYC Pending</option>
          </select>

          <select
            aria-label="Move In Date"
            value={moveInPreset}
            onChange={(e) => setMoveInPreset(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 cursor-pointer"
          >
            <option value="ALL">Move In Date</option>
            <option value="LAST_7_DAYS">Last 7 Days</option>
            <option value="LAST_30_DAYS">Last 30 Days</option>
            <option value="THIS_MONTH">This Month</option>
          </select>

          {!former && (
            <select
              aria-label="Tenant Status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 cursor-pointer"
            >
              {statuses.map(([val, lbl]) => (
                <option key={val} value={val}>{lbl}</option>
              ))}
            </select>
          )}

          <select
            aria-label="Eviction Status"
            value={evictionStatus}
            onChange={(e) => setEvictionStatus(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 cursor-pointer"
          >
            <option value="ALL">Eviction Status</option>
            <option value="ON_NOTICE">On Notice</option>
            <option value="ACTIVE_STAY">Active Stay</option>
          </select>

          <button
            type="button"
            onClick={() => setFiltersOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>Filters</span>
          </button>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs font-semibold text-rose-600 hover:underline cursor-pointer"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      <ReminderBatchStatus tracker={reminders} />

      {residents.isPending && <Skeleton count={6} />}
      {residents.error && (
        <QueryError error={residents.error} retry={() => void residents.refetch()} />
      )}

      {residents.isSuccess && rows.length === 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <p className="text-sm font-bold text-slate-800">No tenants match these filters</p>
          <p className="mt-1 text-xs text-slate-500">
            Try clearing filters or switching properties.
          </p>
        </div>
      )}

      {/* Desktop Table matching ref-3.png */}
      {rows.length > 0 && (
        <div className="hidden lg:block rounded-2xl border border-slate-200/90 bg-white shadow-2xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  {!former && (
                    <th className="py-3.5 pl-4 pr-2 w-8">
                      <input
                        type="checkbox"
                        aria-label="Select all tenants on page"
                        checked={allSelected}
                        onChange={(e) => toggleSelectAll(e.target.checked)}
                      />
                    </th>
                  )}
                  <th className="py-3.5 px-4">
                    <button
                      type="button"
                      onClick={() => handleSort("name")}
                      className="inline-flex items-center gap-1 hover:text-slate-900 cursor-pointer"
                    >
                      Name <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </th>
                  <th className="py-3.5 px-4">
                    <button
                      type="button"
                      onClick={() => handleSort("room")}
                      className="inline-flex items-center gap-1 hover:text-slate-900 cursor-pointer"
                    >
                      Room <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </th>
                  <th className="py-3.5 px-4">
                    <button
                      type="button"
                      onClick={() => handleSort("rent")}
                      className="inline-flex items-center gap-1 hover:text-slate-900 cursor-pointer"
                    >
                      Rent <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </th>
                  <th className="py-3.5 px-4">
                    <button
                      type="button"
                      onClick={() => handleSort("checkOutDate")}
                      className="inline-flex items-center gap-1 hover:text-slate-900 cursor-pointer"
                    >
                      Check Out Date <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </th>
                  <th className="py-3.5 px-4">
                    <button
                      type="button"
                      onClick={() => handleSort("dues")}
                      className="inline-flex items-center gap-1 hover:text-slate-900 cursor-pointer"
                    >
                      Dues <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {rows.map((tenant) => {
                  const badge = getTenantStatusBadge(tenant);
                  const isChecked = selected.includes(tenant.id);
                  const canSelect = !former && ["ACTIVE", "NOTICE_PERIOD"].includes(tenant.status);
                  const fullName = [tenant.firstName, tenant.lastName].filter(Boolean).join(" ");

                  return (
                    <tr
                      key={tenant.id}
                      onClick={() => setQuickTenantId(tenant.id)}
                      className="hover:bg-[var(--secondary)]/35 transition cursor-pointer"
                    >
                      {!former && (
                        <td
                          className="py-3.5 pl-4 pr-2"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {canSelect && (
                            <input
                              type="checkbox"
                              aria-label={`Select ${fullName}`}
                              checked={isChecked}
                              onChange={(e) => select(tenant.id, e.target.checked)}
                            />
                          )}
                        </td>
                      )}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--accent-foreground)] text-xs font-bold">
                            {tenant.firstName?.[0]?.toUpperCase() ?? "T"}
                          </span>
                          <div className="min-w-0">
                            <p className="font-bold text-slate-900 truncate">{fullName}</p>
                            <p className="text-xs text-slate-500">
                              {tenant.property?.name || tenant.mobile}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-medium text-slate-700 whitespace-nowrap">
                        {tenant.room?.roomNumber
                          ? `${tenant.room.roomNumber}${tenant.bed?.bedNumber ? ` ${tenant.bed.bedNumber}` : ""}`
                          : "—"}
                      </td>
                      <td className="py-3.5 px-4 font-bold text-slate-900 tabular-nums">
                        {formatINR(tenant.monthlyRent)}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">
                        {tenant.expectedVacatingDate ? formatDate(tenant.expectedVacatingDate) : "-"}
                      </td>
                      <td
                        className="py-3.5 px-4 tabular-nums"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Link
                          href={`/people/tenants/${tenant.id}?tab=passbook`}
                          className={cn(
                            "inline-flex items-center gap-1 font-bold hover:underline",
                            (tenant.dues ?? 0) > 0 ? "text-rose-600" : "text-slate-700"
                          )}
                        >
                          <span>{formatINR(tenant.dues ?? 0)}</span>
                          <ExternalLink className="h-3 w-3" />
                        </Link>
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={cn(
                            "inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold whitespace-nowrap",
                            badge.tone
                          )}
                        >
                          {!former && !tenant.idProofUrl && <FileWarning className="h-3 w-3" />}
                          {badge.label}
                        </span>
                      </td>
                      <td
                        className="py-3.5 px-4"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="flex items-center justify-end gap-1.5">
                          {["ACTIVE", "NOTICE_PERIOD"].includes(tenant.status) && (
                            <button
                              type="button"
                              onClick={() => setSelectedTenantForDue(tenant)}
                              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1 text-xs font-bold text-[var(--primary)] hover:bg-[var(--secondary)] transition cursor-pointer"
                            >
                              <Plus className="h-3 w-3" /> Dues
                            </button>
                          )}
                          {tenant.mobile && (
                            <a
                              href={`tel:${tenant.mobile}`}
                              aria-label={`Call ${fullName}`}
                              className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-50 text-amber-600 hover:bg-amber-100 transition"
                            >
                              <Phone className="h-3.5 w-3.5" />
                            </a>
                          )}
                          {!former && (
                            <button
                              type="button"
                              onClick={() => setBalanceId(tenant.id)}
                              aria-label={`WhatsApp ${fullName}`}
                              className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 hover:bg-emerald-100 transition cursor-pointer"
                            >
                              <MessageCircle className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Mobile Cards */}
      <div className="grid gap-3 lg:hidden">
        {rows.map((tenant) => {
          const badge = getTenantStatusBadge(tenant);
          const fullName = [tenant.firstName, tenant.lastName].filter(Boolean).join(" ");
          return (
            <div
              key={tenant.id}
              onClick={() => setQuickTenantId(tenant.id)}
              className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs space-y-3 cursor-pointer"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--accent-foreground)] text-sm font-bold">
                    {tenant.firstName?.[0]?.toUpperCase() ?? "T"}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-slate-900">{fullName}</p>
                    <p className="truncate text-xs text-slate-500">
                      {[tenant.room?.roomNumber ? `Room ${tenant.room.roomNumber}` : null, tenant.mobile]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  </div>
                </div>
                <span className={cn("rounded-lg border px-2 py-0.5 text-[10px] font-semibold shrink-0", badge.tone)}>
                  {badge.label}
                </span>
              </div>

              <div className="flex items-center justify-between text-xs border-t border-slate-100 pt-2.5">
                <span className="text-slate-500">
                  Rent <strong className="text-slate-900">{formatINR(tenant.monthlyRent)}</strong>
                </span>
                <span className={cn("font-bold tabular-nums", (tenant.dues ?? 0) > 0 ? "text-rose-600" : "text-slate-700")}>
                  Dues {formatINR(tenant.dues ?? 0)}
                </span>
              </div>

              <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                <Link href={`/people/tenants/${tenant.id}`} className="workspace-button flex-1 !min-h-8 text-xs">
                  Profile 360°
                </Link>
                {["ACTIVE", "NOTICE_PERIOD"].includes(tenant.status) && (
                  <button
                    type="button"
                    onClick={() => setSelectedTenantForDue(tenant)}
                    className="workspace-button primary flex-1 !min-h-8 text-xs"
                  >
                    + Dues
                  </button>
                )}
                {!former && (
                  <button
                    type="button"
                    onClick={() => setBalanceId(tenant.id)}
                    aria-label="WhatsApp"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700"
                  >
                    <MessageCircle className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {(page > 1 || residents.data?.meta.hasMore) && (
        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            className="workspace-button"
            disabled={page === 1}
            onClick={() => setPagination({ scope, page: page - 1 })}
          >
            Previous
          </button>
          <button
            type="button"
            className="workspace-button"
            disabled={!residents.data?.meta.hasMore}
            onClick={() => setPagination({ scope, page: page + 1 })}
          >
            Next
          </button>
        </div>
      )}

      {/* Right Slide-Over Quick Profile Drawer */}
      <TenantQuickDrawer
        tenantId={quickTenantId}
        allTenantIds={rows.map((r) => r.id)}
        onSelectTenant={(id) => setQuickTenantId(id)}
        onClose={() => setQuickTenantId(null)}
        onOpenReminder={(id) => {
          setQuickTenantId(null);
          setBalanceId(id);
        }}
      />

      {/* Tenants Filters Drawer */}
      <Dialog.Root open={filtersOpen} onOpenChange={setFiltersOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="workspace-overlay" />
          <Dialog.Content className="workspace-drawer fixed top-0 right-0 bottom-0 z-70 flex w-full sm:w-[380px] flex-col border-l border-slate-200 bg-white shadow-2xl outline-none">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <Dialog.Title className="text-base font-bold text-slate-900">Tenant Filters</Dialog.Title>
              <Dialog.Close className="workspace-icon" aria-label="Close filters">
                <X className="h-4 w-4" />
              </Dialog.Close>
            </div>
            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Created At
                </label>
                <select
                  value={createdAtPreset}
                  onChange={(e) => setCreatedAtPreset(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                >
                  <option value="ALL">All Time</option>
                  <option value="LAST_7_DAYS">Last 7 Days</option>
                  <option value="LAST_30_DAYS">Last 30 Days</option>
                  <option value="THIS_MONTH">This Month</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Sort By
                </label>
                <select
                  value={sortBy ?? ""}
                  onChange={(e) => setSortBy((e.target.value || undefined) as SortColumn | undefined)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                >
                  <option value="">Default Order</option>
                  <option value="name">Name</option>
                  <option value="room">Room</option>
                  <option value="rent">Rent</option>
                  <option value="dues">Dues</option>
                  <option value="checkOutDate">Check-out Date</option>
                </select>
              </div>
            </div>
            <div className="border-t border-slate-200 px-5 py-3.5 flex gap-2">
              <button type="button" onClick={resetFilters} className="workspace-button flex-1">
                Clear All
              </button>
              <button type="button" onClick={() => setFiltersOpen(false)} className="workspace-button primary flex-1">
                Apply
              </button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      {balanceId && <BalanceActions id={balanceId} close={() => setBalanceId("")} />}
      {confirmation && (
        <BulkMoveOut
          ids={confirmation}
          close={(saved) => {
            setConfirmation(undefined);
            if (saved) setSelection({ scope: selectionScope, ids: [] });
          }}
        />
      )}
    </div>
  );
}

function BulkMoveOut({ ids, close }: { ids: string[]; close: (saved: boolean) => void }) {
  const client = useQueryClient();
  const moveOut = useMutation({
    mutationFn: api.residents.bulkMoveOut,
    onSuccess() {
      for (const key of [
        "resident",
        "residents",
        "rooms",
        "inventoryStats",
        "dashboardMetrics",
        "money",
      ]) {
        void client.invalidateQueries({ queryKey: [key] });
      }
      toast.success(ids.length === 1 ? "Move-out recorded" : "Move-outs recorded");
      close(true);
    },
  });
  return (
    <Dialog.Root
      open
      onOpenChange={(open) => {
        if (!open && !moveOut.isPending) close(false);
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="workspace-overlay" />
        <Dialog.Content className="workspace-dialog">
          <div className="flex justify-between gap-3">
            <div>
              <Dialog.Title className="text-xl font-semibold">Move out selected tenants</Dialog.Title>
              <Dialog.Description className="mt-1 text-sm text-slate-600">
                This closes {ids.length} {ids.length === 1 ? "stay" : "stays"} and releases the assigned beds.
              </Dialog.Description>
            </div>
            <Dialog.Close className="workspace-icon" aria-label="Close move-out form" disabled={moveOut.isPending}>
              <X className="size-5" />
            </Dialog.Close>
          </div>
          <form
            className="workspace-form mt-5"
            onSubmit={(event) => {
              event.preventDefault();
              if (moveOut.isPending) return;
              const fields = new FormData(event.currentTarget);
              moveOut.mutate({
                residentIds: ids,
                moveOutDate: String(fields.get("date")),
                notes: String(fields.get("notes")).trim() || undefined,
                archive: fields.has("archive"),
              });
            }}
          >
            <fieldset className="space-y-4" disabled={moveOut.isPending}>
              <label>Move-out date<input name="date" type="date" required /></label>
              <label>Notes (optional)<textarea name="notes" rows={2} maxLength={1000} /></label>
              <label style={{ display: "flex", alignItems: "center" }}>
                <input className="max-w-4 accent-emerald-800" name="archive" type="checkbox" /> Archive records after move-out
              </label>
            </fieldset>
            {moveOut.error && <p role="alert" className="mt-4 text-sm text-rose-700">{moveOut.error.message}</p>}
            <div className="mt-5 flex justify-end gap-2">
              <Dialog.Close className="workspace-button" disabled={moveOut.isPending}>Cancel</Dialog.Close>
              <button className="workspace-button primary" disabled={moveOut.isPending}>
                {moveOut.isPending ? "Saving…" : "Confirm move-out"}
              </button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
