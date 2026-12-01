"use client";

import { useDeferredValue, useEffect, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { useQuery } from "@tanstack/react-query";
import { Download, ReceiptText, Search, Wallet, X } from "lucide-react";
import { usePropertyStore, useUiStore } from "@/lib/store";
import { api } from "@/lib/api/client";
import { formatINR, formatDate } from "@/lib/utils";
import { PageHeading, QueryError, Skeleton } from "../layout/WorkspaceUI";

const modes = [["UPI", "UPI"], ["CASH", "Cash"], ["BANK_TRANSFER", "Bank transfer"], ["CHEQUE", "Cheque"], ["CASHFREE", "Cashfree"], ["RAZORPAY", "Legacy online"]];
const statuses = [["CONFIRMED", "Confirmed"], ["DISPUTED", "Disputed"], ["PENDING", "Pending"], ["FAILED", "Failed"], ["EXPIRED", "Expired"], ["", "All"]];

export default function CollectionsLedgerTable({ initialStatus = "" }: { initialStatus?: string }) {
  const propertyId = usePropertyStore((state) => state.selectedPropertyId) ?? undefined;
  const openPayment = useUiStore((state) => state.setReceivePaymentOpen);
  const [mode, setMode] = useState("");
  const [status, setStatus] = useState(initialStatus || "CONFIRMED");
  const [search, setSearch] = useState("");
  const term = useDeferredValue(search.trim());
  const [receiptId, setReceiptId] = useState("");
  const [pagination, setPagination] = useState({ scope: "", page: 1 });
  const scope = JSON.stringify([propertyId, mode, status, term]);
  const page = pagination.scope === scope ? pagination.page : 1;
  const payments = useQuery({
    queryKey: ["payments", propertyId, mode, status, term, page],
    queryFn: ({ signal }) => api.payments.list({ propertyId, mode, status, search: term, page, limit: 25 }, signal),
  });
  const summary = useQuery({
    queryKey: ["money", "summary", propertyId],
    queryFn: ({ signal }) => api.money.summary(propertyId, signal),
  });
  return (
    <>
      <PageHeading title="Collections" description="Review confirmed payments and follow up on exceptions." action={<button className="workspace-button primary" onClick={() => openPayment(true)}><Wallet className="size-4" /> Record payment</button>} />
      {summary.data && <dl className="mb-5 grid gap-3 sm:grid-cols-2">
        <div className="workspace-card p-4"><dt className="text-sm text-slate-600">Collected this month</dt><dd className="mt-1 text-2xl font-semibold tabular-nums">{formatINR(summary.data.monthCollection)}</dd></div>
        <button type="button" onClick={() => setStatus("DISPUTED")} className="workspace-card interactive p-4 text-left">
          <span className="block text-sm text-slate-600">Disputed payments ({summary.data.reconciliationCount})</span>
          <span className="mt-1 block text-2xl font-semibold tabular-nums">{formatINR(summary.data.reconciliationAmount)}</span>
        </button>
      </dl>}
      <div className="mb-4 flex flex-wrap gap-2" aria-label="Payment status">
        {statuses.map(([value, label]) => <button key={value} aria-pressed={status === value}
          className={`workspace-button ${status === value ? "primary" : ""}`} onClick={() => setStatus(value)}>{label}</button>)}
      </div>
      <div className="mb-5 flex flex-wrap gap-3">
        <label className="workspace-search max-w-sm"><Search className="size-4" /><input aria-label="Search collections" maxLength={100} placeholder="Search tenant, phone or room" value={search} onChange={(event) => setSearch(event.target.value)} /></label>
        <select className="workspace-button" aria-label="Payment method" value={mode} onChange={(event) => setMode(event.target.value)}>
          <option value="">All payment methods</option>{modes.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
      </div>
      {payments.isPending && <Skeleton />}
      {payments.error && <QueryError error={payments.error} retry={() => void payments.refetch()} />}
      {payments.isSuccess && <div className="workspace-card divide-y divide-slate-100 px-5">
        {!payments.data.data.length && <p className="py-6 text-sm text-slate-600">No payments match these filters.</p>}
        {payments.data.data.map((payment) => (
          <article key={payment.id} className="flex flex-wrap items-center gap-3 py-4">
            <div className="min-w-40 flex-1">
              <h2 className="font-semibold">{[payment.resident?.firstName, payment.resident?.lastName].filter(Boolean).join(" ") || "Tenant"}</h2>
              <p className="mt-1 text-xs text-slate-600">{[payment.collectionProperty, formatDate(payment.collectionDate), modes.find(([value]) => value === payment.mode)?.[1] ?? payment.mode].filter(Boolean).join(" · ")}</p>
            </div>
            <span className="workspace-tag">{payment.status.replaceAll("_", " ")}</span>
            <div className="min-w-24 text-right">
              <strong className="tabular-nums">{formatINR(payment.netAmountPaise ?? payment.amount)}</strong>
              {payment.gatewayRefundedAmount > 0 && <p className="text-xs text-slate-600">{formatINR(payment.gatewayRefundedAmount)} refunded</p>}
            </div>
            {payment.status === "CONFIRMED" && <button className="workspace-button" onClick={() => setReceiptId(payment.id)}><ReceiptText className="size-4" /> Receipt</button>}
          </article>
        ))}
      </div>}
      {(page > 1 || payments.data?.meta.hasMore) && <div className="mt-5 flex items-center justify-end gap-2">
        <button className="workspace-button" disabled={page === 1} onClick={() => setPagination({ scope, page: page - 1 })}>Previous</button>
        <span className="px-2 text-sm text-slate-600">Page {page}</span>
        <button className="workspace-button" disabled={!payments.data?.meta.hasMore} onClick={() => setPagination({ scope, page: page + 1 })}>Next</button>
      </div>}
      {receiptId && <Receipt id={receiptId} close={() => setReceiptId("")} />}
    </>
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
    // The browser object URL belongs to the loaded PDF and is revoked on close.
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
            <Dialog.Title className="text-xl font-semibold">Payment receipt</Dialog.Title>
            <Dialog.Description className="sr-only">Preview or download the confirmed payment receipt.</Dialog.Description>
            <div className="flex items-center gap-2">
              {url && <a className="workspace-button primary" href={url} download={`receipt-${id}.pdf`}><Download className="size-4" /> Download PDF</a>}
              <Dialog.Close className="workspace-icon" aria-label="Close receipt"><X className="size-5" /></Dialog.Close>
            </div>
          </div>
          {receipt.isPending && <Skeleton count={3} />}
          {receipt.error && <QueryError error={receipt.error} retry={() => void receipt.refetch()} />}
          {url && <iframe title="Payment receipt PDF" src={url} className="h-[65vh] w-full rounded-lg border border-slate-200" />}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
