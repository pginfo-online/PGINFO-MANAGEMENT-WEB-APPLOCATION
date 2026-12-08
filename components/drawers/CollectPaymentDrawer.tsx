"use client";

import { useDeferredValue, useRef, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  Banknote,
  Building2,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  CreditCard,
  FileSpreadsheet,
  Smartphone,
  Wallet,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api/client";
import { usePropertyStore, useUiStore } from "@/lib/store";
import { cn, formatDate, formatINR } from "@/lib/utils";
import { QueryError, Skeleton } from "../layout/WorkspaceUI";

function propertyToday() {
  return new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

const COLLECTION_MODES = [
  { key: "CASH", mode: "CASH", label: "Cash", icon: Banknote, tint: "text-emerald-600 bg-emerald-50" },
  { key: "GPAY", mode: "UPI", label: "GPay", icon: Smartphone, tint: "text-blue-600 bg-blue-50" },
  { key: "PHONEPE", mode: "UPI", label: "PhonePe", icon: Smartphone, tint: "text-violet-600 bg-violet-50" },
  { key: "PAYTM", mode: "UPI", label: "Paytm", icon: Wallet, tint: "text-sky-600 bg-sky-50" },
  { key: "UPI", mode: "UPI", label: "UPI", icon: Smartphone, tint: "text-indigo-600 bg-indigo-50" },
  { key: "BANK_TRANSFER", mode: "BANK_TRANSFER", label: "Bank", icon: Building2, tint: "text-slate-700 bg-slate-100" },
  { key: "CARD", mode: "OTHER", label: "Card", icon: CreditCard, tint: "text-amber-600 bg-amber-50" },
  { key: "CHEQUE", mode: "CHEQUE", label: "Cheque", icon: FileSpreadsheet, tint: "text-rose-600 bg-rose-50" },
  { key: "OTHER", mode: "OTHER", label: "Others", icon: Wallet, tint: "text-slate-600 bg-slate-100" },
] as const;

export default function CollectPaymentDrawer() {
  const { isReceivePaymentOpen, selectedResidentForPayment } = useUiStore();
  if (!isReceivePaymentOpen) return null;
  return <PaymentForm initialResident={selectedResidentForPayment} />;
}

function PaymentForm({
  initialResident,
}: {
  initialResident: {
    id: string;
    firstName: string;
    lastName?: string;
    billingRecordId?: string;
  } | null;
}) {
  const client = useQueryClient();
  const close = useUiStore((state) => state.setSelectedResidentForPayment);
  const propertyId = usePropertyStore((state) => state.selectedPropertyId) ?? undefined;
  const [residentId, setResidentId] = useState(initialResident?.id ?? "");
  const [search, setSearch] = useState("");
  const [amount, setAmount] = useState<string | null>(null);
  const [selectedBill, setSelectedBill] = useState(initialResident?.billingRecordId ?? "");
  const [showBreakup, setShowBreakup] = useState(false);
  const [selectedModeKey, setSelectedModeKey] = useState<string>("CASH");
  const [collectionDate, setCollectionDate] = useState(propertyToday);
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const previousCommand = useRef<{ signature: string; id: string } | null>(null);
  const term = useDeferredValue(search.trim());

  const residents = useQuery({
    queryKey: ["residents", "payment-picker", propertyId, term],
    queryFn: () => api.residents.list({ propertyId, search: term, limit: 25 }),
    enabled: !initialResident,
  });

  const context = useQuery({
    queryKey: ["money", "payment-context", residentId],
    queryFn: ({ signal }) => api.money.paymentContext(residentId, signal),
    enabled: !!residentId,
  });

  const mutation = useMutation({
    mutationFn: api.money.record,
    onSuccess() {
      for (const key of [
        "money",
        "dashboardMetrics",
        "dashboard",
        "billing",
        "payments",
        "residents",
        "resident",
      ]) {
        void client.invalidateQueries({ queryKey: [key] });
      }
      toast.success("Payment recorded");
      close(null);
    },
  });

  const bills = context.data?.bills ?? [];
  const eligible = selectedBill ? bills.filter((b) => b.id === selectedBill) : bills;
  const available = eligible.reduce((total, b) => total + b.amount - b.paidAmount, 0);
  const displayedAmount = amount ?? (available ? String(available / 100) : "");
  const parsedPaise = Math.round(Number(displayedAmount || 0) * 100);
  const today = propertyToday();

  // Compute live allocation preview for View Breakup (pure reduce for React Compiler immutability)
  const previewAllocations = eligible.reduce<{
    items: Array<{ bill: (typeof eligible)[number]; dueLeft: number; alloc: number }>;
    remaining: number;
  }>(
    (acc, bill) => {
      const dueLeft = bill.amount - bill.paidAmount;
      const alloc = Math.min(acc.remaining, dueLeft);
      return {
        items: [...acc.items, { bill, dueLeft, alloc }],
        remaining: acc.remaining - alloc,
      };
    },
    { items: [], remaining: Number.isFinite(parsedPaise) && parsedPaise > 0 ? parsedPaise : 0 }
  ).items;

  const modeOption = COLLECTION_MODES.find((m) => m.key === selectedModeKey) ?? COLLECTION_MODES[0];

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (mutation.isPending || !context.data) return;
    setError("");
    const paise = Math.round(Number(displayedAmount) * 100);
    if (!Number.isSafeInteger(paise) || paise <= 0 || paise > available || paise > 2147483647) {
      setError("Enter a valid payment amount within the outstanding balance.");
      return;
    }
    let remaining = paise;
    const allocations = [];
    for (const bill of eligible) {
      if (!remaining) break;
      const applied = Math.min(remaining, bill.amount - bill.paidAmount);
      allocations.push({ billingRecordId: bill.id, amount: applied });
      remaining -= applied;
    }
    if (allocations.length > 100) {
      setError("Record payments for up to 100 dues at a time.");
      return;
    }
    const channelHint =
      modeOption.label !== "Cash" && modeOption.label !== "UPI" && modeOption.label !== "Bank" && modeOption.label !== "Cheque"
        ? `[${modeOption.label}] `
        : "";
    const finalNotes = `${channelHint}${notes.trim()}`.trim() || undefined;
    const payment = {
      residentId,
      amount: paise,
      allocations,
      mode: modeOption.mode,
      collectionDate,
      notes: finalNotes,
    };
    const signature = JSON.stringify(payment);
    if (previousCommand.current?.signature !== signature) {
      previousCommand.current = { signature, id: crypto.randomUUID() };
    }
    mutation.mutate({ ...payment, idempotencyKey: previousCommand.current.id });
  }

  return (
    <Dialog.Root open onOpenChange={(open) => { if (!open && !mutation.isPending) close(null); }}>
      <Dialog.Portal>
        <Dialog.Overlay className="workspace-overlay" />
        <Dialog.Content className="workspace-drawer fixed top-0 right-0 bottom-0 z-70 flex w-full sm:w-[460px] flex-col border-l border-slate-200 bg-white shadow-2xl outline-none">
          {/* Drawer Header matching ref-8.png */}
          <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
            <div className="flex items-center gap-2.5">
              <Dialog.Close
                disabled={mutation.isPending}
                aria-label="Close payment drawer"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 transition cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
              </Dialog.Close>
              <div>
                <Dialog.Title className="text-base font-bold text-slate-900">
                  Record Payment
                </Dialog.Title>
                <Dialog.Description className="text-xs text-slate-500">
                  {initialResident
                    ? [initialResident.firstName, initialResident.lastName].filter(Boolean).join(" ")
                    : "Select tenant & collection mode"}
                </Dialog.Description>
              </div>
            </div>
            <Dialog.Close
              disabled={mutation.isPending}
              aria-label="Dismiss"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </Dialog.Close>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-1 flex-col overflow-hidden">
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
              {!initialResident && (
                <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-2.5">
                  <label className="block text-xs font-semibold text-slate-700">
                    Find Tenant
                    <input
                      maxLength={120}
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search by name, phone or room..."
                      className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-[var(--primary)]"
                    />
                  </label>
                  {residents.isPending && <Skeleton count={1} />}
                  {residents.error && (
                    <QueryError error={residents.error} retry={() => void residents.refetch()} />
                  )}
                  <label className="block text-xs font-semibold text-slate-700">
                    Tenant
                    <select
                      required
                      value={residentId}
                      onChange={(e) => {
                        setResidentId(e.target.value);
                        setAmount(null);
                        setSelectedBill("");
                      }}
                      className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-[var(--primary)]"
                    >
                      <option value="">Choose a tenant...</option>
                      {residents.data?.data.map((r) => (
                        <option key={r.id} value={r.id}>
                          {[r.firstName, r.lastName, r.room?.roomNumber ? `Room ${r.room.roomNumber}` : null, r.mobile]
                            .filter(Boolean)
                            .join(" · ")}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
              )}

              {residentId && context.isPending && <Skeleton count={3} />}
              {context.error && (
                <QueryError error={context.error} retry={() => void context.refetch()} />
              )}

              {context.isSuccess && bills.length === 0 && (
                <div className="rounded-2xl border border-dashed border-emerald-200 bg-emerald-50/60 p-6 text-center">
                  <CheckCircle2 className="mx-auto h-7 w-7 text-emerald-600" />
                  <p className="mt-2 text-sm font-bold text-emerald-900">No pending dues</p>
                  <p className="mt-1 text-xs text-emerald-700">
                    This tenant has zero outstanding dues right now.
                  </p>
                </div>
              )}

              {bills.length > 0 && (
                <>
                  {/* Due Summary Card */}
                  <div className="flex items-center justify-between rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs">
                    <div className="min-w-0 flex-1 pr-2">
                      <select
                        aria-label="Apply payment to"
                        value={selectedBill}
                        onChange={(e) => {
                          setSelectedBill(e.target.value);
                          setAmount(null);
                        }}
                        className="w-full truncate bg-transparent text-sm font-semibold text-slate-800 outline-none cursor-pointer"
                      >
                        <option value="">All Pending Dues ({bills.length})</option>
                        {bills.map((b) => (
                          <option key={b.id} value={b.id}>
                            {b.type.replaceAll("_", " ")} · {formatDate(b.dueDate)}
                          </option>
                        ))}
                      </select>
                    </div>
                    <span className="text-sm font-bold text-rose-600 tabular-nums shrink-0">
                      {formatINR(available)}
                    </span>
                  </div>

                  {/* Net Receivable */}
                  <div className="flex items-center justify-between rounded-2xl border border-slate-200/90 bg-slate-50/60 px-4 py-3">
                    <span className="text-sm font-semibold text-slate-700">Net Receivable</span>
                    <span className="text-base font-bold text-rose-600 tabular-nums">
                      {formatINR(available)}
                    </span>
                  </div>

                  {/* I'm Receiving Hero Box */}
                  <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs space-y-2.5">
                    <label className="block text-sm font-semibold text-slate-800">
                      I&apos;m Receiving
                      <div className="mt-2 flex items-center rounded-xl border-2 border-dashed border-[var(--workspace-selected)] bg-[var(--field)] px-4 py-2.5 focus-within:border-[var(--primary)]">
                        <span className="text-xl font-bold text-slate-500">₹</span>
                        <input
                          name="amount"
                          type="number"
                          min=".01"
                          max={Math.min(available, 2147483647) / 100}
                          step=".01"
                          required
                          value={displayedAmount}
                          onChange={(e) => setAmount(e.target.value)}
                          className="w-full bg-transparent text-center text-2xl font-bold text-slate-900 tabular-nums outline-none"
                        />
                      </div>
                    </label>

                    <button
                      type="button"
                      onClick={() => setShowBreakup((v) => !v)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--primary)] hover:underline cursor-pointer"
                    >
                      <span>{showBreakup ? "Hide Breakup" : "View Breakup"}</span>
                      {showBreakup ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                    </button>

                    {showBreakup && (
                      <div className="mt-2 rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-2">
                        <div className="flex justify-between text-[11px] font-bold uppercase tracking-wider text-slate-500">
                          <span>Due Item</span>
                          <span>Due / Receiving</span>
                        </div>
                        {previewAllocations.map(({ bill, dueLeft, alloc }) => (
                          <div
                            key={bill.id}
                            className="flex items-center justify-between text-xs border-t border-slate-200/70 pt-2"
                          >
                            <div className="min-w-0 pr-2">
                              <p className="font-semibold text-slate-800 truncate">
                                {bill.type.replaceAll("_", " ")}
                              </p>
                              <p className="text-[11px] text-slate-500">
                                {formatDate(bill.dueDate)}
                              </p>
                            </div>
                            <div className="text-right tabular-nums shrink-0">
                              <span className="text-slate-500">{formatINR(dueLeft)} → </span>
                              <strong className="text-emerald-700">{formatINR(alloc)}</strong>
                            </div>
                          </div>
                        ))}
                        {parsedPaise > 0 && parsedPaise <= available && (
                          <p className="pt-1 text-[11px] font-semibold text-emerald-700 flex items-center gap-1">
                            <CheckCircle2 className="h-3.5 w-3.5" /> Amounts Match
                          </p>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Collection Date */}
                  <div className="flex items-center justify-between rounded-2xl border border-slate-200/90 bg-white px-4 py-3">
                    <span className="text-sm font-semibold text-slate-700">Collection Date</span>
                    <input
                      name="collectionDate"
                      type="date"
                      max={today}
                      required
                      value={collectionDate}
                      onChange={(e) => setCollectionDate(e.target.value)}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-800 outline-none focus:border-[var(--primary)]"
                    />
                  </div>

                  {/* Visual Collection Mode Tiles */}
                  <div className="rounded-2xl border border-slate-200/90 bg-white p-4 space-y-3">
                    <span className="block text-sm font-semibold text-slate-800">
                      Collection Mode
                    </span>
                    <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                      {COLLECTION_MODES.map((m) => {
                        const Icon = m.icon;
                        const active = selectedModeKey === m.key;
                        return (
                          <button
                            key={m.key}
                            type="button"
                            onClick={() => setSelectedModeKey(m.key)}
                            className={cn(
                              "flex flex-col items-center justify-center gap-1.5 rounded-xl border p-2.5 text-center transition cursor-pointer",
                              active
                                ? "border-[var(--primary)] bg-[var(--accent)]/50 ring-1 ring-[var(--primary)]/30"
                                : "border-slate-200 bg-white hover:bg-slate-50"
                            )}
                          >
                            <span className={cn("flex h-8 w-8 items-center justify-center rounded-lg", m.tint)}>
                              <Icon className="h-4 w-4" />
                            </span>
                            <span className="text-[11px] font-semibold text-slate-700">
                              {m.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Notes */}
                  <label className="block rounded-2xl border border-slate-200/90 bg-white p-4 text-xs font-semibold text-slate-700">
                    Notes or Reference (Optional)
                    <textarea
                      name="notes"
                      rows={2}
                      maxLength={1000}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="UTR / transaction ID or remarks..."
                      className="mt-2 w-full rounded-xl border border-slate-200 bg-[var(--field)] px-3 py-2 text-sm font-normal outline-none focus:border-[var(--primary)]"
                    />
                  </label>
                </>
              )}

              {(error || mutation.error) && (
                <p role="alert" className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
                  {error || mutation.error?.message}
                </p>
              )}
            </div>

            {/* Sticky Footer CTA */}
            <div className="border-t border-slate-200 bg-white px-5 py-4">
              <button
                type="submit"
                disabled={mutation.isPending || !eligible.length}
                className="workspace-button primary w-full !min-h-11 text-sm font-bold shadow-sm"
              >
                {mutation.isPending ? "Recording Payment…" : "Record Payment"}
              </button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
