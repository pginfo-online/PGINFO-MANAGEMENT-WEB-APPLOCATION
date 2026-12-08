"use client";

import { useState } from "react";
import Link from "next/link";
import * as Dialog from "@radix-ui/react-dialog";
import { useQuery } from "@tanstack/react-query";
import {
  AlertTriangle,
  ArrowRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Edit3,
  FileText,
  LockOpen,
  MessageCircle,
  Phone,
  Plus,
  Receipt,
  ShieldCheck,
  Wallet,
  X,
} from "lucide-react";
import { api } from "@/lib/api/client";
import { useUiStore } from "@/lib/store";
import { cn, formatDate, formatINR } from "@/lib/utils";
import { QueryError, Skeleton } from "../layout/WorkspaceUI";

export default function TenantQuickDrawer({
  tenantId,
  allTenantIds = [],
  onSelectTenant,
  onClose,
  onOpenReminder,
}: {
  tenantId: string | null;
  allTenantIds?: string[];
  onSelectTenant?: (id: string) => void;
  onClose: () => void;
  onOpenReminder?: (id: string) => void;
}) {
  const { setSelectedTenantForDue, setSelectedResidentForPayment } = useUiStore();
  const [fabOpen, setFabOpen] = useState(false);
  const [openSections, setOpenSections] = useState({
    renting: true,
    financial: true,
    verification: true,
    documents: false,
  });

  const profile = useQuery({
    queryKey: ["resident", tenantId],
    queryFn: () => api.residents.get(tenantId!),
    enabled: !!tenantId,
  });

  if (!tenantId) return null;

  const tenant = profile.data;
  const idx = allTenantIds.indexOf(tenantId);
  const prevId = idx > 0 ? allTenantIds[idx - 1] : null;
  const nextId = idx >= 0 && idx < allTenantIds.length - 1 ? allTenantIds[idx + 1] : null;

  const toggle = (key: keyof typeof openSections) =>
    setOpenSections((s) => ({ ...s, [key]: !s[key] }));

  const pendingCount =
    (tenant && !tenant.idProofUrl ? 1 : 0) + (tenant && !tenant.agreementUrl ? 1 : 0);

  return (
    <Dialog.Root open={!!tenantId} onOpenChange={(open) => { if (!open) onClose(); }}>
      <Dialog.Portal>
        <Dialog.Overlay className="workspace-overlay" />
        <Dialog.Content className="workspace-drawer fixed top-0 right-0 bottom-0 z-70 flex w-full sm:w-[440px] flex-col border-l border-slate-200 bg-white shadow-2xl outline-none">
          {/* Header with Prev/Next & Close */}
          <div className="flex items-center justify-between gap-2 border-b border-slate-200 px-5 py-3.5">
            <div className="flex items-center gap-2 min-w-0">
              {allTenantIds.length > 1 && onSelectTenant && (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={!prevId}
                    onClick={() => prevId && onSelectTenant(prevId)}
                    aria-label="Previous tenant"
                    className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 text-slate-600 disabled:opacity-40 cursor-pointer"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    disabled={!nextId}
                    onClick={() => nextId && onSelectTenant(nextId)}
                    aria-label="Next tenant"
                    className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 text-slate-600 disabled:opacity-40 cursor-pointer"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              )}
              <Dialog.Title className="truncate text-sm font-bold text-slate-900">
                {tenant ? `${tenant.firstName}'s profile` : "Tenant Profile"}
              </Dialog.Title>
              <Dialog.Description className="sr-only">
                Quick view of tenant tenancy, finances, verification, and actions.
              </Dialog.Description>
            </div>
            <Dialog.Close className="workspace-icon !h-8 !w-8" aria-label="Close quick profile">
              <X className="h-4 w-4" />
            </Dialog.Close>
          </div>

          {/* Scrollable Body */}
          <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4 pb-20">
            {profile.isPending && <Skeleton count={5} />}
            {profile.error && (
              <QueryError error={profile.error} retry={() => void profile.refetch()} />
            )}

            {tenant && (
              <>
                {/* Hero Row */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--accent-foreground)] text-lg font-bold">
                      {tenant.firstName?.[0]?.toUpperCase() ?? "T"}
                    </span>
                    <div className="min-w-0">
                      <h2 className="truncate text-base font-bold text-slate-900">
                        {[tenant.firstName, tenant.lastName].filter(Boolean).join(" ")}
                      </h2>
                      <p className="text-xs text-slate-500">{tenant.mobile}</p>
                      <span className="mt-1 inline-flex rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 border border-emerald-200">
                        {tenant.status?.replaceAll("_", " ")}
                      </span>
                    </div>
                  </div>
                  <Link
                    href={`/people/tenants/${tenant.id}`}
                    onClick={onClose}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-[var(--primary)] hover:bg-[var(--secondary)] transition shrink-0"
                  >
                    See Details <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

                {/* Call / WhatsApp / Status Tiles */}
                <div className="grid grid-cols-3 gap-2">
                  <a
                    href={`tel:${tenant.mobile}`}
                    className="flex flex-col items-center justify-center gap-1 rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition"
                  >
                    <Phone className="h-4 w-4 text-amber-600" />
                    <span>Call</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => onOpenReminder?.(tenant.id)}
                    className="flex flex-col items-center justify-center gap-1 rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition cursor-pointer"
                  >
                    <MessageCircle className="h-4 w-4 text-emerald-600" />
                    <span>WhatsApp</span>
                  </button>
                  <div className="flex flex-col items-center justify-center gap-1 rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 text-xs font-semibold text-slate-700">
                    <LockOpen className="h-4 w-4 text-[var(--primary)]" />
                    <span>{tenant.status === "ACTIVE" ? "Unlocked" : tenant.status?.replaceAll("_", " ")}</span>
                  </div>
                </div>

                {/* Room Allocation Strip */}
                <div className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--secondary)]/60 px-3.5 py-2.5 text-xs">
                  <span className="font-semibold text-slate-700">
                    Room :{" "}
                    <strong className="text-slate-900">
                      {tenant.room?.roomNumber ?? "Unassigned"}
                      {tenant.bed?.bedNumber ? ` - ${tenant.bed.bedNumber}` : ""}
                    </strong>
                  </span>
                  <Link
                    href={`/people/tenants/${tenant.id}`}
                    onClick={onClose}
                    className="inline-flex items-center gap-1 font-bold text-[var(--primary)] hover:underline"
                  >
                    <Edit3 className="h-3 w-3" /> Change
                  </Link>
                </div>

                {pendingCount > 0 && (
                  <Link
                    href={`/people/tenants/${tenant.id}?tab=documents`}
                    onClick={onClose}
                    className="flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50/80 px-3.5 py-2.5 text-xs font-semibold text-amber-800"
                  >
                    <span className="flex items-center gap-2">
                      <AlertTriangle className="h-4 w-4" />
                      {pendingCount} Pending {pendingCount === 1 ? "Task" : "Tasks"}
                    </span>
                    <ChevronRight className="h-4 w-4" />
                  </Link>
                )}

                {/* Renting Summary Accordion */}
                <div className="rounded-2xl border border-slate-200/90 bg-white overflow-hidden">
                  <button
                    type="button"
                    onClick={() => toggle("renting")}
                    className="flex w-full items-center justify-between px-4 py-3 text-xs font-bold text-slate-800 hover:bg-slate-50 cursor-pointer"
                  >
                    <span>Renting Summary</span>
                    {openSections.renting ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                  </button>
                  {openSections.renting && (
                    <dl className="border-t border-slate-100 px-4 py-3 space-y-2 text-xs">
                      {[
                        ["Date Of Joining", formatDate(tenant.joiningDate)],
                        ["Move Out Date", tenant.moveOutDate ? formatDate(tenant.moveOutDate) : "—"],
                        ["Rent Amount", formatINR(tenant.monthlyRent)],
                        ["Security Deposit", formatINR(tenant.securityDeposit)],
                        ["Add Rent On", `${tenant.rentDueDay ?? tenant.property?.rentDueDay ?? 1} of every month`],
                      ].map(([k, v]) => (
                        <div key={k} className="flex justify-between gap-2">
                          <dt className="text-slate-500">{k}</dt>
                          <dd className="font-semibold text-slate-900 tabular-nums">{v}</dd>
                        </div>
                      ))}
                    </dl>
                  )}
                </div>

                {/* Financial Summary Accordion */}
                <div className="rounded-2xl border border-slate-200/90 bg-white overflow-hidden">
                  <button
                    type="button"
                    onClick={() => toggle("financial")}
                    className="flex w-full items-center justify-between px-4 py-3 text-xs font-bold text-slate-800 hover:bg-slate-50 cursor-pointer"
                  >
                    <span>Financial Summary</span>
                    {openSections.financial ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                  </button>
                  {openSections.financial && (
                    <dl className="border-t border-slate-100 px-4 py-3 space-y-2 text-xs">
                      <div className="flex justify-between">
                        <dt className="text-slate-500">Total Dues</dt>
                        <dd className="font-bold text-rose-600 tabular-nums">
                          {formatINR(tenant.financialSummary?.outstandingBalance ?? 0)}
                        </dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-slate-500">Total Collection</dt>
                        <dd className="font-bold text-emerald-600 tabular-nums">
                          {formatINR(tenant.financialSummary?.totalPaid ?? 0)}
                        </dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-slate-500">Security Deposit</dt>
                        <dd className="font-semibold text-slate-900 tabular-nums">
                          {formatINR(tenant.securityDeposit ?? 0)}
                        </dd>
                      </div>
                    </dl>
                  )}
                </div>

                {/* Verification Status Accordion */}
                <div className="rounded-2xl border border-slate-200/90 bg-white overflow-hidden">
                  <button
                    type="button"
                    onClick={() => toggle("verification")}
                    className="flex w-full items-center justify-between px-4 py-3 text-xs font-bold text-slate-800 hover:bg-slate-50 cursor-pointer"
                  >
                    <span>Verification Status</span>
                    {openSections.verification ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                  </button>
                  {openSections.verification && (
                    <div className="border-t border-slate-100 px-4 py-3 space-y-2 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500">ID Verification</span>
                        <span className={cn("font-bold", tenant.idProofUrl ? "text-emerald-600" : "text-amber-600")}>
                          {tenant.idProofUrl ? "Uploaded" : "Pending"}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500">Rental Agreement</span>
                        <span className={cn("font-bold", tenant.agreementUrl ? "text-emerald-600" : "text-amber-600")}>
                          {tenant.agreementUrl ? "Uploaded" : "Pending"}
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Documents Accordion */}
                <div className="rounded-2xl border border-slate-200/90 bg-white overflow-hidden">
                  <button
                    type="button"
                    onClick={() => toggle("documents")}
                    className="flex w-full items-center justify-between px-4 py-3 text-xs font-bold text-slate-800 hover:bg-slate-50 cursor-pointer"
                  >
                    <span>Documents</span>
                    {openSections.documents ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                  </button>
                  {openSections.documents && (
                    <div className="border-t border-slate-100 px-4 py-3 text-xs">
                      {!tenant.idProofUrl && !tenant.agreementUrl ? (
                        <p className="text-slate-500">No documents uploaded yet.</p>
                      ) : (
                        <div className="space-y-1.5">
                          {tenant.idProofUrl && (
                            <a href={tenant.idProofUrl} target="_blank" rel="noreferrer" className="flex items-center gap-2 font-semibold text-[var(--primary)] hover:underline">
                              <ShieldCheck className="h-3.5 w-3.5" /> View ID Proof
                            </a>
                          )}
                          {tenant.agreementUrl && (
                            <a href={tenant.agreementUrl} target="_blank" rel="noreferrer" className="flex items-center gap-2 font-semibold text-[var(--primary)] hover:underline">
                              <FileText className="h-3.5 w-3.5" /> View Rental Agreement
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </>
            )}
          </div>

          {/* Floating + Action Pill Menu */}
          {tenant && (
            <div className="absolute right-5 bottom-5 flex flex-col items-end gap-2">
              {fabOpen && (
                <div className="flex flex-col items-end gap-1.5 panel-enter">
                  <button
                    type="button"
                    onClick={() => {
                      setFabOpen(false);
                      setSelectedTenantForDue(tenant);
                    }}
                    className="inline-flex items-center gap-2 rounded-full bg-white border border-slate-200 px-3.5 py-2 text-xs font-bold text-slate-800 shadow-lg hover:bg-[var(--secondary)] cursor-pointer"
                  >
                    <Receipt className="h-3.5 w-3.5 text-[var(--primary)]" /> Add Dues
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setFabOpen(false);
                      setSelectedResidentForPayment(tenant);
                    }}
                    className="inline-flex items-center gap-2 rounded-full bg-white border border-slate-200 px-3.5 py-2 text-xs font-bold text-slate-800 shadow-lg hover:bg-[var(--secondary)] cursor-pointer"
                  >
                    <Wallet className="h-3.5 w-3.5 text-emerald-600" /> Record Payment
                  </button>
                  <Link
                    href={`/people/tenants/${tenant.id}`}
                    onClick={onClose}
                    className="inline-flex items-center gap-2 rounded-full bg-white border border-slate-200 px-3.5 py-2 text-xs font-bold text-slate-800 shadow-lg hover:bg-[var(--secondary)]"
                  >
                    <Edit3 className="h-3.5 w-3.5 text-[var(--primary)]" /> Open Full 360°
                  </Link>
                </div>
              )}
              <button
                type="button"
                aria-label="Open actions menu"
                onClick={() => setFabOpen((v) => !v)}
                className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--primary)] text-white shadow-xl hover:opacity-95 transition cursor-pointer"
              >
                <Plus className={cn("h-5 w-5 transition-transform", fabOpen && "rotate-45")} />
              </button>
            </div>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
