"use client";

import { useEffect, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowUpDown,
  ChevronDown,
  ChevronUp,
  Download,
  ReceiptText,
  Search,
  Wallet,
  X,
} from "lucide-react";
import { api } from "@/lib/api/client";
import { usePropertyStore, useUiStore } from "@/lib/store";
import { useDebouncedValue } from "@/lib/use-debounced-value";
import { formatDate, formatINR } from "@/lib/utils";
import KpiStrip, { type KpiStripItem } from "../layout/KpiStrip";
import DateRangePicker, { type DateRangeValue } from "../layout/DateRangePicker";
import { SmoothCollapse } from "../motion/MotionPrimitives";
import { QueryError, Skeleton } from "../layout/WorkspaceUI";

const MODES = [
  ["", "All Modes"],
  ["UPI", "UPI"],
  ["CASH", "Cash"],
  ["BANK_TRANSFER", "Bank Transfer"],
  ["CHEQUE", "Cheque"],
  ["CASHFREE", "Cashfree"],
  ["RAZORPAY", "Razorpay"],
  ["OTHER", "Other"],
] as const;

const COLLECTION_TYPES = [
  ["", "All Types"],
  ["RENT", "Rent"],
  ["SECURITY_DEPOSIT", "Security Deposit"],
  ["ELECTRICITY", "Electricity"],
  ["MAINTENANCE", "Maintenance"],
  ["OTHER", "Other"],
] as const;

const STATUSES = [
  ["CONFIRMED", "Confirmed"],
  ["DISPUTED", "Disputed"],
  ["PENDING", "Pending"],
  ["FAILED", "Failed"],
  ["", "All"],
] as const;

export default function CollectionsLedgerTable({
  initialStatus = "",
}: {
  initialStatus?: string;
}) {
  const propertyId = usePropertyStore((state) => state.selectedPropertyId) ?? undefined;
  const openPayment = useUiStore((state) => state.setReceivePaymentOpen);
  const [overviewOpen, setOverviewOpen] = useState(true);
  const [kpiKey, setKpiKey] = useState<string | null>(null);
  const [mode, setMode] = useState("");
  const [collectionType, setCollectionType] = useState("");
  const [status, setStatus] = useState(initialStatus || "CONFIRMED");
  const [dateRange, setDateRange] = useState<DateRangeValue>({
    preset: "ALL",
    startDate: "",
    endDate: "",
  });
  const startDate = dateRange.startDate;
  const endDate = dateRange.endDate;
  const [sortBy, setSortBy] = useState<"collectionDate" | "amount" | "tenant">("collectionDate");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [search, setSearch] = useState("");
  const term = useDebouncedValue(search.trim());
  const [receiptId, setReceiptId] = useState("");

  const scope = JSON.stringify([
    propertyId,
    kpiKey,
    mode,
    collectionType,
    status,
    startDate,
    endDate,
    sortBy,
    sortOrder,
    term,
  ]);
  const [pagination, setPagination] = useState({ scope: "", page: 1 });
  const page = pagination.scope === scope ? pagination.page : 1;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "f") {
        e.preventDefault();
        document.getElementById("collections-search-input")?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const effectiveType =
    kpiKey === "rent"
      ? "RENT"
      : kpiKey === "electricity"
        ? "ELECTRICITY"
        : kpiKey === "deposit"
          ? "SECURITY_DEPOSIT"
          : collectionType || undefined;
  const effectiveStatus = kpiKey === "disputed" ? "DISPUTED" : status;

  const payments = useQuery({
    queryKey: [
      "payments",
      propertyId,
      mode,
      effectiveType,
      effectiveStatus,
      startDate,
      endDate,
      sortBy,
      sortOrder,
      term,
      page,
    ],
    queryFn: ({ signal }) =>
      api.payments.list(
        {
          propertyId,
          mode: mode || undefined,
          collectionType: effectiveType,
          status: effectiveStatus || undefined,
          startDate: startDate || undefined,
          endDate: endDate || undefined,
          sortBy,
          sortOrder,
          search: term,
          page,
          limit: 25,
        },
        signal
      ),
  });

  const summary = useQuery({
    queryKey: ["money", "summary", propertyId],
    queryFn: ({ signal }) => api.money.summary(propertyId, signal),
  });

  const s = summary.data;
  const kpiItems: KpiStripItem[] = [
    { key: "month", label: "This Month Collection", value: formatINR(s?.monthCollection ?? 0), tone: "success" },
    { key: "total", label: "Total Collection", value: formatINR(s?.totalCollection ?? s?.monthCollection ?? 0), tone: "success" },
    { key: "today", label: "Today's Collection", value: formatINR(s?.todayCollection ?? 0), tone: "success" },
    { key: "duesCol", label: "Month Dues Collection", value: formatINR(s?.monthDuesCollection ?? 0), tone: "primary" },
    { key: "rent", label: "Month Rent Collection", value: formatINR(s?.monthRentCollection ?? 0), tone: "success" },
    { key: "electricity", label: "Electricity Collection", value: formatINR(s?.monthElectricityCollection ?? 0), tone: "primary" },
    { key: "deposit", label: "Deposit Collection", value: formatINR(s?.monthDepositCollection ?? 0), tone: "neutral" },
    {
      key: "disputed",
      label: `Disputed (${s?.reconciliationCount ?? 0})`,
      value: formatINR(s?.reconciliationAmount ?? 0),
      tone: "danger",
    },
  ];

  const rows = payments.data?.data ?? [];
  const toggleSort = (col: typeof sortBy) => {
    if (sortBy === col) setSortOrder((o) => (o === "asc" ? "desc" : "asc"));
    else {
      setSortBy(col);
      setSortOrder("desc");
    }
  };

  return (
    <div className="space-y-4 pb-12">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setOverviewOpen((v) => !v)}
          className="inline-flex items-center gap-1.5 text-lg sm:text-xl font-bold text-slate-900 cursor-pointer"
        >
          <span>Collections Overview</span>
          {overviewOpen ? <ChevronUp className="h-4 w-4 text-slate-500" /> : <ChevronDown className="h-4 w-4 text-slate-500" />}
        </button>

        <div className="flex flex-wrap items-center gap-2.5 flex-1 justify-end">
          <label className="workspace-search max-w-xs sm:max-w-sm">
            <Search className="h-4 w-4" />
            <input
              id="collections-search-input"
              aria-label="Search tenants with collections"
              placeholder="Search tenant, phone or room..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <kbd className="hidden sm:inline rounded border border-slate-200 px-1.5 py-0.5 text-[10px] font-semibold text-slate-500">
              ⌘ F
            </kbd>
          </label>

          <button
            type="button"
            onClick={() => openPayment(true)}
            className="workspace-button primary"
          >
            <Wallet className="h-4 w-4" />
            <span>Record Payment</span>
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <SmoothCollapse open={overviewOpen}>
        <KpiStrip
          items={kpiItems}
          activeKey={kpiKey}
          onSelect={(key) => setKpiKey(key === "total" ? null : key)}
        />
      </SmoothCollapse>

      {/* Result Count + Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <p className="text-sm sm:text-base font-bold text-slate-900 tabular-nums">
          {formatINR(s?.monthCollection ?? 0)} <span className="text-slate-400 font-normal">/</span>{" "}
          {payments.data?.meta.total ?? 0} Results
        </p>

        <div className="flex flex-wrap items-center gap-2">
          <DateRangePicker
            ariaLabel="Collection Date Range"
            value={dateRange}
            onChange={setDateRange}
          />
          <select
            aria-label="Payment Mode"
            value={mode}
            onChange={(e) => setMode(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 cursor-pointer"
          >
            {MODES.map(([v, l]) => (
              <option key={v} value={v}>{l}</option>
            ))}
          </select>
          <select
            aria-label="Collection Type"
            value={collectionType}
            onChange={(e) => setCollectionType(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 cursor-pointer"
          >
            {COLLECTION_TYPES.map(([v, l]) => (
              <option key={v} value={v}>{l}</option>
            ))}
          </select>
          <select
            aria-label="Payment Status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 cursor-pointer"
          >
            {STATUSES.map(([v, l]) => (
              <option key={v} value={v}>{l}</option>
            ))}
          </select>
        </div>
      </div>

      {payments.isPending && <Skeleton count={5} />}
      {payments.error && (
        <QueryError error={payments.error} retry={() => void payments.refetch()} />
      )}

      {payments.isSuccess && rows.length === 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <p className="text-sm font-bold text-slate-800">No payments match these filters</p>
          <p className="mt-1 text-xs text-slate-500">
            Adjust date range, payment mode, or status to see more transactions.
          </p>
        </div>
      )}

      {rows.length > 0 && (
        <>
          {/* Desktop Table matching ref-4.png */}
          <div className="hidden lg:block rounded-2xl border border-slate-200/90 bg-white shadow-2xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="py-3.5 px-5">
                      <button
                        type="button"
                        onClick={() => toggleSort("tenant")}
                        className="inline-flex items-center gap-1 hover:text-slate-900 cursor-pointer"
                      >
                        Tenant <ArrowUpDown className="h-3 w-3" />
                      </button>
                    </th>
                    <th className="py-3.5 px-5">Room</th>
                    <th className="py-3.5 px-5">
                      <button
                        type="button"
                        onClick={() => toggleSort("amount")}
                        className="inline-flex items-center gap-1 hover:text-slate-900 cursor-pointer"
                      >
                        Amount <ArrowUpDown className="h-3 w-3" />
                      </button>
                    </th>
                    <th className="py-3.5 px-5">
                      <button
                        type="button"
                        onClick={() => toggleSort("collectionDate")}
                        className="inline-flex items-center gap-1 hover:text-slate-900 cursor-pointer"
                      >
                        Received On <ArrowUpDown className="h-3 w-3" />
                      </button>
                    </th>
                    <th className="py-3.5 px-5">Payment Mode</th>
                    <th className="py-3.5 px-5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {rows.map((payment) => (
                    <tr key={payment.id} className="hover:bg-[var(--secondary)]/35 transition">
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-3">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--accent-foreground)] text-xs font-bold">
                            {payment.resident?.firstName?.[0]?.toUpperCase() ?? "T"}
                          </span>
                          <div>
                            <p className="font-bold text-slate-900">
                              {[payment.resident?.firstName, payment.resident?.lastName]
                                .filter(Boolean)
                                .join(" ") || "Tenant"}
                            </p>
                            <p className="text-xs text-slate-500">
                              {payment.collectionProperty}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-5 text-slate-700 font-medium">
                        {payment.resident?.room?.roomNumber
                          ? `Room ${payment.resident.room.roomNumber}${payment.resident.bed?.bedNumber ? ` · ${payment.resident.bed.bedNumber}` : ""}`
                          : "—"}
                      </td>
                      <td className="py-3.5 px-5 font-bold text-emerald-600 tabular-nums">
                        {formatINR(payment.netAmountPaise ?? payment.amount)}
                      </td>
                      <td className="py-3.5 px-5 text-slate-700">
                        {formatDate(payment.collectionDate)}
                      </td>
                      <td className="py-3.5 px-5">
                        <span className="inline-flex items-center rounded-lg bg-[var(--accent)] px-2.5 py-1 text-xs font-semibold text-[var(--accent-foreground)]">
                          {MODES.find(([v]) => v === payment.mode)?.[1] ?? payment.mode}
                        </span>
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        {payment.status === "CONFIRMED" ? (
                          <button
                            type="button"
                            onClick={() => setReceiptId(payment.id)}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-[var(--primary)] hover:bg-[var(--secondary)] transition cursor-pointer"
                          >
                            <ReceiptText className="h-3.5 w-3.5" />
                            <span>Receipt</span>
                          </button>
                        ) : (
                          <span className="workspace-tag">{payment.status}</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Card List */}
          <div className="grid gap-3 lg:hidden">
            {rows.map((payment) => (
              <div
                key={payment.id}
                className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      {[payment.resident?.firstName, payment.resident?.lastName]
                        .filter(Boolean)
                        .join(" ") || "Tenant"}
                    </p>
                    <p className="text-xs text-slate-500">
                      {[payment.collectionProperty, formatDate(payment.collectionDate)]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  </div>
                  <strong className="text-base font-bold text-emerald-600 tabular-nums">
                    {formatINR(payment.netAmountPaise ?? payment.amount)}
                  </strong>
                </div>
                <div className="flex items-center justify-between pt-1">
                  <span className="inline-flex rounded-lg bg-[var(--accent)] px-2.5 py-1 text-xs font-semibold text-[var(--accent-foreground)]">
                    {MODES.find(([v]) => v === payment.mode)?.[1] ?? payment.mode}
                  </span>
                  {payment.status === "CONFIRMED" && (
                    <button
                      type="button"
                      onClick={() => setReceiptId(payment.id)}
                      className="workspace-button !min-h-8 text-xs"
                    >
                      <ReceiptText className="h-3.5 w-3.5" /> Receipt
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {(page > 1 || payments.data?.meta.hasMore) && (
        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            disabled={page === 1}
            onClick={() => setPagination({ scope, page: page - 1 })}
            className="workspace-button"
          >
            Previous
          </button>
          <span className="px-2 text-xs font-semibold text-slate-600">Page {page}</span>
          <button
            type="button"
            disabled={!payments.data?.meta.hasMore}
            onClick={() => setPagination({ scope, page: page + 1 })}
            className="workspace-button"
          >
            Next
          </button>
        </div>
      )}

      {receiptId && <Receipt id={receiptId} close={() => setReceiptId("")} />}
    </div>
  );
}

function Receipt({ id, close }: { id: string; close: () => void }) {
  const receipt = useQuery({
    queryKey: ["payments", "receipt-pdf", id],
    queryFn: ({ signal }) => api.payments.receiptPdf(id, signal),
    gcTime: 0,
  });
  const [preview, setPreview] = useState<{ pdf: Blob; url: string }>();

  useEffect(() => {
    if (!receipt.data) return;
    const url = URL.createObjectURL(receipt.data);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPreview({ pdf: receipt.data, url });
    return () => URL.revokeObjectURL(url);
  }, [receipt.data]);

  const url = preview?.pdf === receipt.data ? preview?.url : undefined;

  return (
    <Dialog.Root open onOpenChange={(open) => { if (!open) close(); }}>
      <Dialog.Portal>
        <Dialog.Overlay className="workspace-overlay" />
        <Dialog.Content className="workspace-dialog !max-w-4xl">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <Dialog.Title className="text-xl font-semibold">Payment Receipt</Dialog.Title>
            <Dialog.Description className="sr-only">
              Preview or download the confirmed payment receipt.
            </Dialog.Description>
            <div className="flex items-center gap-2">
              {url && (
                <a className="workspace-button primary" href={url} download={`receipt-${id}.pdf`}>
                  <Download className="size-4" /> Download PDF
                </a>
              )}
              <Dialog.Close className="workspace-icon" aria-label="Close receipt">
                <X className="size-5" />
              </Dialog.Close>
            </div>
          </div>
          {receipt.isPending && <Skeleton count={3} />}
          {receipt.error && (
            <QueryError error={receipt.error} retry={() => void receipt.refetch()} />
          )}
          {url && (
            <iframe
              title="Payment receipt PDF"
              src={url}
              className="h-[65vh] w-full rounded-xl border border-slate-200"
            />
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
