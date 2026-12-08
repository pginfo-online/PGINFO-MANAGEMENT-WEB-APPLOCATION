"use client";

import { useState } from "react";
import Link from "next/link";
import * as Dialog from "@radix-ui/react-dialog";
import * as Dropdown from "@radix-ui/react-dropdown-menu";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertTriangle,
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Edit3,
  FileText,
  History,
  IndianRupee,
  LockOpen,
  MessageCircle,
  MoreVertical,
  Phone,
  Plus,
  Printer,
  ShieldCheck,
  Upload,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { api, authStorage } from "@/lib/api/client";
import { useUiStore } from "@/lib/store";
import { cn, formatDate, formatDateTime, formatINR } from "@/lib/utils";
import TenantAutopay from "./TenantAutopay";
import ChangeAllocationDialog from "./ChangeAllocationDialog";
import BalanceActions from "../money/BalanceActions";
import { QueryError, Skeleton } from "../layout/WorkspaceUI";

type ProfileTab = "Joining Form" | "Profile Details" | "Documents" | "Passbook" | "Rental Agreement";
type Action = "edit" | "notice" | "move-out";

const TABS: ProfileTab[] = [
  "Joining Form",
  "Profile Details",
  "Documents",
  "Passbook",
  "Rental Agreement",
];

export default function TenantProfile360({ tenantId }: { tenantId: string }) {
  const client = useQueryClient();
  const [tab, setTab] = useState<ProfileTab>("Profile Details");
  const [passbookSub, setPassbookSub] = useState<"Charges" | "Payments">("Charges");
  const [showAllocation, setShowAllocation] = useState(false);
  const [action, setAction] = useState<Action>();
  const [activityOpen, setActivityOpen] = useState(false);
  const [balanceModal, setBalanceModal] = useState(false);
  const [openAccordions, setOpenAccordions] = useState({
    renting: true,
    personal: true,
    guardian: false,
  });
  const [page, setPage] = useState(1);

  const { setSelectedTenantForDue, setSelectedResidentForPayment } = useUiStore();

  const profile = useQuery({
    queryKey: ["resident", tenantId],
    queryFn: () => api.residents.get(tenantId),
  });

  const dues = useQuery({
    queryKey: ["billing", "resident", tenantId, page],
    queryFn: ({ signal }) => api.billing.list({ residentId: tenantId, page, limit: 25 }, signal),
    enabled: profile.isSuccess && tab === "Passbook" && passbookSub === "Charges",
  });

  const payments = useQuery({
    queryKey: ["payments", "resident", tenantId, page],
    queryFn: ({ signal }) => api.payments.list({ residentId: tenantId, page, limit: 25 }, signal),
    enabled: profile.isSuccess && tab === "Passbook" && passbookSub === "Payments",
  });

  const activity = useQuery({
    queryKey: ["resident", tenantId, "activity", page],
    queryFn: ({ signal }) => api.dashboard.activity("Resident", tenantId, signal, page),
    enabled: profile.isSuccess && activityOpen,
  });

  const templates = useQuery({
    queryKey: ["templates"],
    queryFn: api.templates.list,
    enabled: profile.isSuccess && tab === "Rental Agreement",
  });

  const [selectedTemplateId, setSelectedTemplateId] = useState<string>("");
  const templateList = templates.data ?? [];
  const activeTemplateId = selectedTemplateId || templateList[0]?.id || "";

  const renderedAgreement = useQuery({
    queryKey: ["templates", "render", activeTemplateId, tenantId],
    queryFn: () => api.templates.render(activeTemplateId, tenantId),
    enabled: profile.isSuccess && tab === "Rental Agreement" && !!activeTemplateId,
  });

  const uploadDoc = useMutation({
    mutationFn: async ({ field, file }: { field: "idProofUrl" | "agreementUrl"; file: File }) => {
      const uploaded = await api.uploads.upload(file, "tenant-document");
      return api.residents.update(tenantId, { [field]: uploaded.url });
    },
    onSuccess() {
      void client.invalidateQueries({ queryKey: ["resident", tenantId] });
      void client.invalidateQueries({ queryKey: ["residents"] });
      toast.success("Document uploaded and linked");
    },
    onError(err: any) {
      toast.error(err.message || "Document upload failed");
    },
  });

  if (profile.isPending) return <Skeleton layout="cards" count={5} />;
  if (profile.error) return <QueryError error={profile.error} retry={() => void profile.refetch()} />;

  const tenant = profile.data;
  const name = [tenant.firstName, tenant.lastName].filter(Boolean).join(" ");
  const active = ["ACTIVE", "NOTICE_PERIOD"].includes(tenant.status);
  const canManageAutopay = ["OWNER", "ADMIN", "MANAGER"].includes(
    authStorage.getUser()?.activeOrganizationRole ?? ""
  );
  const date = (value?: string) => (value ? formatDate(value) : "—");
  const pendingCount = (!tenant.idProofUrl ? 1 : 0) + (!tenant.agreementUrl ? 1 : 0);

  return (
    <div className="space-y-4 pb-24">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link className="workspace-button" href="/people/tenants">
          <ArrowLeft className="size-4" /> Back to Tenants
        </Link>
        {active && (
          <button
            type="button"
            onClick={() => setSelectedResidentForPayment(tenant)}
            className="workspace-button primary"
          >
            <IndianRupee className="h-4 w-4" /> Record Payment
          </button>
        )}
      </div>

      {/* 2-Column RentOK Profile 360 Layout matching ref-7.png */}
      <div className="grid items-start gap-5 lg:grid-cols-[310px_minmax(0,1fr)]">
        {/* Left Sticky Sidebar */}
        <div className="space-y-4 lg:sticky lg:top-[calc(var(--app-header-height)+1rem)]">
          <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs space-y-4">
            <div className="flex items-center gap-3">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--accent-foreground)] text-lg font-bold">
                {tenant.firstName?.[0]?.toUpperCase() ?? "T"}
              </span>
              <div className="min-w-0">
                <h1 className="truncate text-base font-bold text-slate-900">{name}</h1>
                <p className="text-xs text-slate-500">{tenant.mobile}</p>
                <span className="mt-1 inline-flex rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 border border-emerald-200">
                  {tenant.status?.replaceAll("_", " ")}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <a
                href={`tel:${tenant.mobile}`}
                className="flex flex-col items-center justify-center gap-1 rounded-xl border border-slate-200 bg-slate-50/70 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
              >
                <Phone className="h-4 w-4 text-amber-600" />
                <span>Call</span>
              </a>
              <button
                type="button"
                onClick={() => setBalanceModal(true)}
                className="flex flex-col items-center justify-center gap-1 rounded-xl border border-slate-200 bg-slate-50/70 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <MessageCircle className="h-4 w-4 text-emerald-600" />
                <span>WhatsApp</span>
              </button>
              <div className="flex flex-col items-center justify-center gap-1 rounded-xl border border-slate-200 bg-slate-50/70 py-2 text-xs font-semibold text-slate-700">
                <LockOpen className="h-4 w-4 text-[var(--primary)]" />
                <span>{active ? "Unlocked" : "Closed"}</span>
              </div>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--secondary)]/60 px-3 py-2 text-xs">
              <span className="font-semibold text-slate-700 truncate">
                Room :{" "}
                <strong className="text-slate-900">
                  {tenant.room?.roomNumber ?? "—"}
                  {tenant.bed?.bedNumber ? `-${tenant.bed.bedNumber}` : ""}
                </strong>
              </span>
              {active && (
                <button
                  type="button"
                  onClick={() => setShowAllocation(true)}
                  aria-label="Change room"
                  className="text-[var(--primary)] hover:underline font-bold cursor-pointer"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {pendingCount > 0 && (
              <button
                type="button"
                onClick={() => setTab("Documents")}
                className="flex w-full items-center justify-between rounded-xl border border-amber-200 bg-amber-50/80 px-3 py-2 text-xs font-semibold text-amber-800 cursor-pointer"
              >
                <span className="flex items-center gap-1.5">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  {pendingCount} Pending {pendingCount === 1 ? "Task" : "Tasks"}
                </span>
                <span>Resolve →</span>
              </button>
            )}
          </section>

          {/* Renting Summary Card */}
          <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900">Renting Summary</h2>
              <button
                type="button"
                onClick={() => setTab("Passbook")}
                className="text-xs font-semibold text-[var(--primary)] hover:underline cursor-pointer"
              >
                Passbook →
              </button>
            </div>
            <dl className="space-y-2.5 text-xs">
              {[
                ["Date Of Joining", date(tenant.joiningDate)],
                ["Move Out Date", date(tenant.moveOutDate || tenant.expectedVacatingDate)],
                ["Rent Amount", formatINR(tenant.monthlyRent)],
                ["Security Deposit", formatINR(tenant.securityDeposit)],
                ["Outstanding", formatINR(tenant.financialSummary?.outstandingBalance ?? 0)],
                ["Add Rent On", `${tenant.rentDueDay ?? tenant.property?.rentDueDay ?? 1} of every month`],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-2">
                  <dt className="text-slate-500">{k}</dt>
                  <dd className="font-semibold text-slate-900 tabular-nums">{v}</dd>
                </div>
              ))}
            </dl>
          </section>

          {canManageAutopay && <TenantAutopay tenant={tenant} active={active} />}
        </div>

        {/* Right Main Content Area with 5 RentOK Tabs */}
        <section className="rounded-2xl border border-slate-200/90 bg-white shadow-2xs overflow-hidden min-w-0">
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar border-b border-slate-200 px-4 pt-2">
            {TABS.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => {
                  setTab(item);
                  setPage(1);
                }}
                className={cn(
                  "shrink-0 border-b-2 px-3.5 py-3 text-xs sm:text-sm font-semibold transition cursor-pointer",
                  tab === item
                    ? "border-[var(--primary)] text-[var(--primary)]"
                    : "border-transparent text-slate-500 hover:text-slate-800"
                )}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="p-5 sm:p-6">
            {tab === "Joining Form" && (
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-base font-bold text-slate-900">Tenant Joining Form</h2>
                    <p className="text-xs text-slate-500">
                      Onboarding summary captured at move-in
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="workspace-button !min-h-8 text-xs"
                  >
                    <Printer className="h-3.5 w-3.5" /> Print
                  </button>
                </div>
                <dl className="grid gap-4 sm:grid-cols-2 rounded-2xl border border-slate-200/80 bg-slate-50/50 p-4 text-sm">
                  {[
                    ["Full Name", name],
                    ["Mobile", tenant.mobile],
                    ["Property", tenant.property?.name ?? "—"],
                    ["Room & Bed", [tenant.room?.roomNumber, tenant.bed?.bedNumber].filter(Boolean).join(" - ") || "—"],
                    ["Date of Joining", date(tenant.joiningDate)],
                    ["Monthly Rent", formatINR(tenant.monthlyRent)],
                    ["Security Deposit", formatINR(tenant.securityDeposit)],
                    ["Stay Type", tenant.stayType?.replaceAll("_", " ") ?? "Long Stay"],
                    ["Profession / Type", tenant.tenantType ?? tenant.profession ?? "—"],
                    ["Permanent Address", tenant.permanentAddress || "—"],
                  ].map(([k, v]) => (
                    <div key={k}>
                      <dt className="text-xs text-slate-500">{k}</dt>
                      <dd className="mt-0.5 font-semibold text-slate-900">{v}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}

            {tab === "Profile Details" && (
              <div className="space-y-4">
                {/* Renting Details Accordion */}
                <div className="rounded-2xl border border-slate-200/90 overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenAccordions((s) => ({ ...s, renting: !s.renting }))}
                    className="flex w-full items-center justify-between bg-slate-50/70 px-4 py-3 text-sm font-bold text-slate-900 cursor-pointer"
                  >
                    <span>Renting Details</span>
                    {openAccordions.renting ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                  </button>
                  {openAccordions.renting && (
                    <dl className="grid gap-x-8 gap-y-3 p-4 sm:grid-cols-2 text-xs sm:text-sm">
                      {[
                        ["Full Name", name],
                        ["Fixed Rent", formatINR(tenant.monthlyRent)],
                        ["Add Rent On", `${tenant.rentDueDay ?? 1} of every cycle`],
                        ["Rental Frequency", `Every ${tenant.rentalFrequencyMonths ?? 1} month(s)`],
                        ["Stay Type", tenant.stayType?.replaceAll("_", " ") ?? "Long Stay"],
                        ["Security Deposit", formatINR(tenant.securityDeposit)],
                        ["Room", [tenant.room?.roomNumber, tenant.bed?.bedNumber].filter(Boolean).join(" - ") || "—"],
                        ["Date Of Joining", date(tenant.joiningDate)],
                        ["Move Out Date", date(tenant.moveOutDate || tenant.expectedVacatingDate)],
                        ["Lock-in Ends", date(tenant.lockInEndDate)],
                        ["Notice Period (Days)", tenant.noticePeriodDays ?? "—"],
                        ["Agreement Period (Months)", tenant.agreementPeriodMonths ?? "—"],
                        ["WhatsApp Reminders", tenant.sendWhatsappReminder !== false ? "Enabled" : "Disabled"],
                        ["Tenant Added On", date(tenant.createdAt)],
                      ].map(([k, v]) => (
                        <div key={String(k)} className="flex justify-between gap-3 border-b border-slate-100 pb-2">
                          <dt className="text-slate-500">{k}</dt>
                          <dd className="font-semibold text-slate-900 text-right">{v}</dd>
                        </div>
                      ))}
                    </dl>
                  )}
                </div>

                {/* Personal Details Accordion */}
                <div className="rounded-2xl border border-slate-200/90 overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenAccordions((s) => ({ ...s, personal: !s.personal }))}
                    className="flex w-full items-center justify-between bg-slate-50/70 px-4 py-3 text-sm font-bold text-slate-900 cursor-pointer"
                  >
                    <span>Tenant Personal Details</span>
                    {openAccordions.personal ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                  </button>
                  {openAccordions.personal && (
                    <dl className="grid gap-x-8 gap-y-3 p-4 sm:grid-cols-2 text-xs sm:text-sm">
                      {[
                        ["Contact Number", tenant.mobile],
                        ["WhatsApp Number", tenant.whatsappNumber || tenant.mobile],
                        ["Alternate Number", tenant.alternatePhone || "—"],
                        ["Email", tenant.email || "—"],
                        ["Tenant Type", tenant.tenantType || "—"],
                        ["Permanent Address", tenant.permanentAddress || "—"],
                        ["Remarks / Notes", tenant.notes || "—"],
                      ].map(([k, v]) => (
                        <div key={String(k)} className="flex justify-between gap-3 border-b border-slate-100 pb-2">
                          <dt className="text-slate-500">{k}</dt>
                          <dd className="font-semibold text-slate-900 text-right">{v}</dd>
                        </div>
                      ))}
                    </dl>
                  )}
                </div>

                {/* Guardian & Parent Details */}
                <div className="rounded-2xl border border-slate-200/90 overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenAccordions((s) => ({ ...s, guardian: !s.guardian }))}
                    className="flex w-full items-center justify-between bg-slate-50/70 px-4 py-3 text-sm font-bold text-slate-900 cursor-pointer"
                  >
                    <span>Guardian & Parent Details</span>
                    {openAccordions.guardian ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                  </button>
                  {openAccordions.guardian && (
                    <dl className="grid gap-x-8 gap-y-3 p-4 sm:grid-cols-2 text-xs sm:text-sm">
                      {[
                        ["Parent / Guardian Name", tenant.parentName || "—"],
                        ["Parent Phone", tenant.parentPhone || "—"],
                        ["Emergency Contact", tenant.emergencyContact || "—"],
                      ].map(([k, v]) => (
                        <div key={String(k)} className="flex justify-between gap-3 border-b border-slate-100 pb-2">
                          <dt className="text-slate-500">{k}</dt>
                          <dd className="font-semibold text-slate-900 text-right">{v}</dd>
                        </div>
                      ))}
                    </dl>
                  )}
                </div>
              </div>
            )}

            {tab === "Documents" && (
              <div className="space-y-4">
                <div>
                  <h2 className="text-base font-bold text-slate-900">KYC & Agreement Documents</h2>
                  <p className="text-xs text-slate-500">
                    Upload Govt ID proof or signed rental agreement (JPEG, PNG, WebP, or PDF up to 10MB).
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  {[
                    {
                      field: "idProofUrl" as const,
                      title: "Govt ID Proof",
                      url: tenant.idProofUrl,
                    },
                    {
                      field: "agreementUrl" as const,
                      title: "Signed Rental Agreement",
                      url: tenant.agreementUrl,
                    },
                  ].map((doc) => (
                    <div
                      key={doc.field}
                      className="rounded-2xl border border-slate-200/90 bg-slate-50/50 p-4 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-slate-900">{doc.title}</span>
                        <span
                          className={cn(
                            "rounded-full px-2.5 py-0.5 text-[10px] font-bold",
                            doc.url ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"
                          )}
                        >
                          {doc.url ? "Uploaded" : "Pending"}
                        </span>
                      </div>

                      {doc.url && (
                        <a
                          href={doc.url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--primary)] hover:underline"
                        >
                          <ShieldCheck className="h-4 w-4" /> View uploaded file →
                        </a>
                      )}

                      <label className="workspace-button w-full cursor-pointer">
                        <Upload className="h-4 w-4" />
                        <span>{uploadDoc.isPending ? "Uploading…" : doc.url ? "Replace File" : "Upload File"}</span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp,application/pdf"
                          className="sr-only"
                          disabled={uploadDoc.isPending}
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) uploadDoc.mutate({ field: doc.field, file });
                          }}
                        />
                      </label>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === "Passbook" && (
              <div className="space-y-5">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    ["Total Billed", formatINR(tenant.financialSummary?.totalBilled ?? 0), "text-slate-900"],
                    ["Total Collected", formatINR(tenant.financialSummary?.totalPaid ?? 0), "text-emerald-600"],
                    ["Total Dues", formatINR(tenant.financialSummary?.outstandingBalance ?? 0), "text-rose-600"],
                    ["Security Deposit", formatINR(tenant.securityDeposit ?? 0), "text-[var(--primary)]"],
                  ].map(([k, v, cls]) => (
                    <div key={String(k)} className="rounded-2xl border border-slate-200/80 bg-slate-50/50 p-3.5">
                      <span className="text-[11px] font-medium text-slate-500">{k}</span>
                      <p className={cn("mt-1 text-base font-bold tabular-nums", cls)}>{v}</p>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1">
                    {(["Charges", "Payments"] as const).map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => {
                          setPassbookSub(s);
                          setPage(1);
                        }}
                        className={cn(
                          "rounded-lg px-3 py-1 text-xs font-semibold cursor-pointer transition",
                          passbookSub === s ? "bg-white text-[var(--primary)] shadow-2xs" : "text-slate-600"
                        )}
                      >
                        {s}
                      </button>
                    ))}
                  </div>

                  {active && (
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedTenantForDue(tenant)}
                        className="workspace-button !min-h-8 text-xs"
                      >
                        + Add Dues
                      </button>
                      <button
                        type="button"
                        onClick={() => setBalanceModal(true)}
                        className="workspace-button !min-h-8 text-xs"
                      >
                        Discount / Reminder
                      </button>
                    </div>
                  )}
                </div>

                {passbookSub === "Charges" ? (
                  dues.isPending ? (
                    <Skeleton count={3} />
                  ) : dues.error ? (
                    <QueryError error={dues.error} retry={() => void dues.refetch()} />
                  ) : (dues.data?.data ?? []).length === 0 ? (
                    <p className="py-6 text-center text-sm text-slate-500">No charges recorded.</p>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {(dues.data?.data ?? []).map((item: any) => (
                        <div key={item.id} className="flex items-center justify-between py-3 text-sm">
                          <div>
                            <p className="font-semibold text-slate-900">
                              {item.description || item.type.replaceAll("_", " ")}
                            </p>
                            <p className="text-xs text-slate-500">Due {date(item.dueDate)}</p>
                          </div>
                          <div className="text-right">
                            <p className="font-bold tabular-nums">{formatINR(item.amount)}</p>
                            <span className="text-[11px] font-semibold text-slate-500">
                              {item.status?.replaceAll("_", " ")}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )
                ) : payments.isPending ? (
                  <Skeleton count={3} />
                ) : payments.error ? (
                  <QueryError error={payments.error} retry={() => void payments.refetch()} />
                ) : (payments.data?.data ?? []).length === 0 ? (
                  <p className="py-6 text-center text-sm text-slate-500">No payments recorded.</p>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {(payments.data?.data ?? []).map((p: any) => (
                      <div key={p.id} className="flex items-center justify-between py-3 text-sm">
                        <div>
                          <p className="font-semibold text-slate-900">{p.mode?.replaceAll("_", " ")}</p>
                          <p className="text-xs text-slate-500">{date(p.collectionDate)}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-emerald-600 tabular-nums">{formatINR(p.amount)}</p>
                          <span className="text-[11px] font-semibold text-slate-500">
                            {p.status?.replaceAll("_", " ")}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {tab === "Rental Agreement" && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-base font-bold text-slate-900">Rental Agreement</h2>
                    <p className="text-xs text-slate-500">
                      Generate or print a Leave & License agreement from your templates
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {templateList.length > 0 && (
                      <select
                        value={activeTemplateId}
                        onChange={(e) => setSelectedTemplateId(e.target.value)}
                        className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold"
                      >
                        {templateList.map((tpl: any) => (
                          <option key={tpl.id} value={tpl.id}>{tpl.name}</option>
                        ))}
                      </select>
                    )}
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="workspace-button !min-h-8 text-xs"
                    >
                      <Printer className="h-3.5 w-3.5" /> Print Agreement
                    </button>
                  </div>
                </div>

                {templates.isPending || renderedAgreement.isPending ? (
                  <Skeleton count={4} />
                ) : renderedAgreement.data?.renderedContent ? (
                  <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-5 text-xs sm:text-sm leading-relaxed whitespace-pre-wrap text-slate-800 max-h-[55vh] overflow-y-auto">
                    {renderedAgreement.data.renderedContent}
                  </div>
                ) : (
                  <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-5 text-xs sm:text-sm leading-relaxed text-slate-800 space-y-3">
                    <div className="flex items-center gap-2 font-bold text-slate-900">
                      <FileText className="h-4 w-4 text-[var(--primary)]" />
                      <span>Standard Leave & License Preview</span>
                    </div>
                    <p>
                      This Leave and License Agreement is made between{" "}
                      <strong>{tenant.property?.ownerName || tenant.property?.name || "Licensor"}</strong>{" "}
                      (Licensor) and <strong>{name}</strong> (Licensee, Mobile: {tenant.mobile}) for{" "}
                      <strong>
                        {tenant.property?.name}
                        {tenant.room?.roomNumber ? `, Room ${tenant.room.roomNumber}` : ""}
                        {tenant.bed?.bedNumber ? ` (${tenant.bed.bedNumber})` : ""}
                      </strong>.
                    </p>
                    <p>
                      Commencement Date: <strong>{date(tenant.joiningDate)}</strong> · Monthly License Fee:{" "}
                      <strong>{formatINR(tenant.monthlyRent)}</strong> · Security Deposit:{" "}
                      <strong>{formatINR(tenant.securityDeposit)}</strong> · Notice Period:{" "}
                      <strong>{tenant.noticePeriodDays ?? 30} days</strong>.
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Floating Bottom Action Pill Bar matching ref-7.png */}
      {active && (
        <div className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-35 flex items-center rounded-2xl bg-[var(--primary)] text-white shadow-2xl border border-white/15 overflow-hidden">
          <button
            type="button"
            onClick={() => setSelectedTenantForDue(tenant)}
            className="flex flex-col items-center justify-center gap-0.5 px-4 py-2.5 text-[11px] font-semibold hover:bg-white/15 transition cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Add Dues</span>
          </button>
          <button
            type="button"
            onClick={() => setAction("edit")}
            className="flex flex-col items-center justify-center gap-0.5 px-4 py-2.5 text-[11px] font-semibold hover:bg-white/15 transition border-l border-white/15 cursor-pointer"
          >
            <Edit3 className="h-4 w-4" />
            <span>Edit</span>
          </button>
          <button
            type="button"
            onClick={() => setActivityOpen(true)}
            className="flex flex-col items-center justify-center gap-0.5 px-4 py-2.5 text-[11px] font-semibold hover:bg-white/15 transition border-l border-white/15 cursor-pointer"
          >
            <History className="h-4 w-4" />
            <span>Activity Log</span>
          </button>
          <Dropdown.Root>
            <Dropdown.Trigger
              aria-label="More tenant actions"
              className="flex items-center justify-center px-3 py-3 hover:bg-white/15 transition border-l border-white/15 cursor-pointer"
            >
              <MoreVertical className="h-4 w-4" />
            </Dropdown.Trigger>
            <Dropdown.Portal>
              <Dropdown.Content side="top" align="end" sideOffset={8} className="workspace-menu">
                <Dropdown.Item onSelect={() => setAction("notice")}>Give Notice</Dropdown.Item>
                <Dropdown.Item onSelect={() => setBalanceModal(true)}>Add Discount</Dropdown.Item>
                <Dropdown.Item onSelect={() => setShowAllocation(true)}>Change Room</Dropdown.Item>
                <Dropdown.Separator className="my-1 border-t border-slate-200" />
                <Dropdown.Item
                  onSelect={() => setAction("move-out")}
                  className="text-rose-600 font-semibold"
                >
                  Move Out Tenant
                </Dropdown.Item>
              </Dropdown.Content>
            </Dropdown.Portal>
          </Dropdown.Root>
        </div>
      )}

      {/* Activity Log Slide-over Drawer */}
      <Dialog.Root open={activityOpen} onOpenChange={setActivityOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="workspace-overlay" />
          <Dialog.Content className="workspace-drawer fixed top-0 right-0 bottom-0 z-70 flex w-full sm:w-[400px] flex-col border-l border-slate-200 bg-white shadow-2xl outline-none">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <Dialog.Title className="text-base font-bold text-slate-900">
                Activity Log · {name}
              </Dialog.Title>
              <Dialog.Close className="workspace-icon" aria-label="Close activity log">
                <X className="h-4 w-4" />
              </Dialog.Close>
            </div>
            <div className="flex-1 overflow-y-auto p-5 space-y-3">
              {activity.isPending && <Skeleton count={4} />}
              {activity.isSuccess && (activity.data?.data ?? []).length === 0 && (
                <p className="text-sm text-slate-500">No activity recorded for this tenant.</p>
              )}
              {(activity.data?.data ?? []).map((item) => (
                <div key={item.id} className="rounded-xl border border-slate-200/80 p-3 text-xs">
                  <p className="font-bold text-slate-900 capitalize">
                    {item.action.replaceAll(/[._]/g, " ")}
                  </p>
                  <p className="text-slate-500 mt-0.5">{formatDateTime(item.createdAt)}</p>
                </div>
              ))}
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      {balanceModal && <BalanceActions id={tenantId} close={() => setBalanceModal(false)} />}
      {showAllocation && (
        <ChangeAllocationDialog tenant={tenant} close={() => setShowAllocation(false)} />
      )}
      {action && (
        <TenantEditor tenant={tenant} action={action} close={() => setAction(undefined)} />
      )}
    </div>
  );
}

interface TenantEditorDetails {
  id: string;
  firstName: string;
  lastName?: string;
  mobile: string;
  email?: string;
  whatsappNumber?: string;
  parentPhone?: string;
  permanentAddress?: string;
  sendWhatsappReminder?: boolean;
  expectedVacatingDate?: string;
}

function TenantEditor({
  tenant,
  action,
  close,
}: {
  tenant: TenantEditorDetails;
  action: Action;
  close: () => void;
}) {
  const client = useQueryClient();
  const title =
    action === "edit"
      ? "Edit tenant profile"
      : action === "notice"
        ? "Record notice"
        : "Move out tenant";

  const mutation = useMutation({
    mutationFn: (form: FormData) => {
      const field = (key: string) => String(form.get(key) ?? "").trim();
      if (action === "notice") {
        return api.residents.notice(tenant.id, { date: field("date"), reason: field("reason") });
      }
      if (action === "move-out") {
        return api.residents.moveOut(tenant.id, {
          moveOutDate: field("date"),
          notes: field("reason") || undefined,
        });
      }
      return api.residents.update(tenant.id, {
        firstName: field("firstName"),
        lastName: field("lastName"),
        mobile: field("mobile"),
        email: field("email") || null,
        whatsappNumber: field("whatsappNumber") || null,
        parentPhone: field("parentPhone") || null,
        permanentAddress: field("permanentAddress") || null,
        sendWhatsappReminder: form.has("sendWhatsappReminder"),
      });
    },
    onSuccess() {
      for (const key of ["resident", "residents", "rooms", "inventoryStats", "dashboardMetrics", "money"]) {
        void client.invalidateQueries({ queryKey: [key] });
      }
      toast.success(
        action === "edit"
          ? "Profile updated"
          : action === "notice"
            ? "Notice recorded"
            : "Move-out recorded"
      );
      close();
    },
  });

  return (
    <Dialog.Root open onOpenChange={(open) => { if (!open && !mutation.isPending) close(); }}>
      <Dialog.Portal>
        <Dialog.Overlay className="workspace-overlay" />
        <Dialog.Content className="workspace-dialog">
          <div className="flex justify-between gap-3">
            <div>
              <Dialog.Title className="text-xl font-semibold">{title}</Dialog.Title>
              <Dialog.Description className="mt-1 text-sm text-slate-600">
                {action === "move-out"
                  ? "Confirm the move-out date to close the stay and release the bed."
                  : [tenant.firstName, tenant.lastName].filter(Boolean).join(" ")}
              </Dialog.Description>
            </div>
            <Dialog.Close className="workspace-icon" aria-label="Close tenant form" disabled={mutation.isPending}>
              <X className="size-5" />
            </Dialog.Close>
          </div>
          <form
            className="workspace-form mt-5"
            onSubmit={(event) => {
              event.preventDefault();
              if (!mutation.isPending) mutation.mutate(new FormData(event.currentTarget));
            }}
          >
            <fieldset className="grid gap-4 sm:grid-cols-2" disabled={mutation.isPending}>
              {action === "edit" ? (
                <>
                  <label>First name<input name="firstName" required minLength={2} defaultValue={tenant.firstName} /></label>
                  <label>Last name<input name="lastName" defaultValue={tenant.lastName} /></label>
                  <label>Mobile<input name="mobile" type="tel" required pattern="[6-9][0-9]{9}" defaultValue={tenant.mobile} /></label>
                  <label>WhatsApp number<input name="whatsappNumber" type="tel" pattern="[6-9][0-9]{9}" defaultValue={tenant.whatsappNumber ?? ""} /></label>
                  <label>Parent phone<input name="parentPhone" type="tel" pattern="[6-9][0-9]{9}" defaultValue={tenant.parentPhone ?? ""} /></label>
                  <label>Email<input name="email" type="email" defaultValue={tenant.email} /></label>
                  <label className="sm:col-span-2">Permanent address<textarea name="permanentAddress" defaultValue={tenant.permanentAddress ?? ""} /></label>
                  <label className="!flex items-center gap-2 sm:col-span-2">
                    <input type="checkbox" name="sendWhatsappReminder" defaultChecked={tenant.sendWhatsappReminder !== false} /> Enable WhatsApp reminders
                  </label>
                </>
              ) : (
                <>
                  <label>Date<input name="date" type="date" required defaultValue={tenant.expectedVacatingDate?.slice(0, 10)} /></label>
                  <label className="sm:col-span-2">
                    {action === "notice" ? "Reason" : "Notes (optional)"}
                    <textarea name="reason" rows={3} required={action === "notice"} maxLength={1000} />
                  </label>
                </>
              )}
            </fieldset>
            {mutation.error && <p role="alert" className="mt-4 text-sm text-rose-700">{mutation.error.message}</p>}
            <div className="mt-5 flex justify-end gap-2">
              <Dialog.Close className="workspace-button" disabled={mutation.isPending}>Cancel</Dialog.Close>
              <button className="workspace-button primary" disabled={mutation.isPending}>
                {mutation.isPending ? "Saving…" : title}
              </button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
