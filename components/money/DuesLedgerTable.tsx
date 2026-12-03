"use client";

import { useState } from "react";
import { MessageSquare, Zap } from "lucide-react";
import { usePropertyStore, useUiStore } from "@/lib/store";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, authStorage } from "@/lib/api/client";
import { formatINR, formatDate } from "@/lib/utils";
import { toast } from "sonner";
import { PageHeading, QueryError, Skeleton } from "../layout/WorkspaceUI";
import { TenantBalances } from "./MoneyWorkspace";
import ReminderBatchStatus from "../communications/ReminderBatchStatus";
import { useReminderBatch } from "../communications/useReminderBatch";

export default function DuesLedgerTable() {
  const propertyId = usePropertyStore((state) => state.selectedPropertyId) ?? undefined;
  const setSelectedResidentForPayment = useUiStore((state) => state.setSelectedResidentForPayment);
  const queryClient = useQueryClient();
  const canRemind = ["OWNER", "ADMIN", "MANAGER"].includes(authStorage.getUser()?.activeOrganizationRole ?? "");
  const [view, setView] = useState<"balances" | "billing">("balances");
  const [status, setStatus] = useState("");
  const tracker = useReminderBatch();
  const [pagination, setPagination] = useState({ scope: "", page: 1 });
  const scope = JSON.stringify([propertyId, status]);
  const page = pagination.scope === scope ? pagination.page : 1;
  const { data: duesData, isLoading, error, refetch } = useQuery({
    queryKey: ["billing", propertyId, status, page],
    queryFn: ({ signal }) => api.billing.list({ propertyId, page, status, limit: 25 }, signal),
    enabled: view === "billing",
  });
  const dues = duesData?.data ?? [];
  function handleBulkReminder() {
    if (confirm("Send a WhatsApp rent reminder to every eligible tenant in the current property scope?")) {
      tracker.start({ propertyId });
    }
  }

  const waive = useMutation({
    mutationFn: (dueId: string) => api.billing.cancel(dueId, "Manager waiver"),
    onSuccess() {
      toast.success("Due waived");
      for (const key of ["billing", "money", "dashboardMetrics"]) {
        void queryClient.invalidateQueries({ queryKey: [key] });
      }
    },
    onError(error) { toast.error(error.message); },
  });

  return (
    <div className="space-y-4 pb-12">
      <PageHeading title="Dues" description="Review tenant balances and billing records." action={canRemind ? <button className="workspace-button primary" onClick={handleBulkReminder} disabled={tracker.active && !tracker.terminal}>
        <MessageSquare className="size-4" /> Bulk WhatsApp reminder
      </button> : undefined} />
      <ReminderBatchStatus tracker={tracker} />
      <div className="workspace-tabs">
        <button className="workspace-button" aria-pressed={view === "balances"} onClick={() => setView("balances")}>Tenant balances</button>
        <button className="workspace-button" aria-pressed={view === "billing"} onClick={() => setView("billing")}>Billing records</button>
      </div>
      {view === "balances" ? <TenantBalances /> : <>
      <label className="flex items-center gap-3 text-sm">Billing status
        <select className="workspace-button" value={status} onChange={(event) => setStatus(event.target.value)}>
          <option value="">All</option>
          {["ISSUED", "DUE", "PARTIALLY_PAID", "OVERDUE", "PAID", "CANCELLED", "DRAFT"].map((value) => <option value={value} key={value}>{value.replaceAll("_", " ")}</option>)}
        </select>
      </label>
      {error && <QueryError error={error} retry={() => void refetch()} />}
      {/* Table Section */}
      <div className="rounded-3xl bg-white border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/60 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                <th className="py-3.5 px-6">TENANT</th>
                <th className="py-3.5 px-6">ROOM</th>
                <th className="py-3.5 px-6">AMOUNT</th>
                <th className="py-3.5 px-6">DUE DATE</th>
                <th className="py-3.5 px-6">STATUS</th>
                <th className="py-3.5 px-6 text-right">ACTION</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    <Skeleton count={4} />
                  </td>
                </tr>
              ) : dues.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    No billing records in this view.
                  </td>
                </tr>
              ) : (
                dues.map((due) => {
                  const balancePaise = ["PAID", "CANCELLED", "DRAFT"].includes(due.status) ? 0 : Math.max(0, due.amount - due.paidAmount);
                  return (
                    <tr key={due.id} className="hover:bg-slate-50/70 transition group">
                      {/* Tenant */}
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div className="h-9 w-9 rounded-full bg-rose-100 text-rose-700 font-bold flex items-center justify-center text-xs">
                            {due.resident?.firstName?.charAt(0) || "T"}
                          </div>
                          <div>
                            <span className="font-bold text-slate-900 block">
                              {due.resident?.firstName || "Resident"} {due.resident?.lastName}
                            </span>
                            <span className="text-xs text-slate-400">
                              {due.resident?.mobile}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Room */}
                      <td className="py-4 px-6 font-medium text-slate-700">
                        {due.resident?.room?.roomNumber ?? "—"}
                      </td>

                      {/* Amount */}
                      <td className="py-4 px-6">
                        <div className="flex flex-col">
                          <span className="font-bold text-base text-rose-600">
                            {formatINR(balancePaise)}
                          </span>
                          <span className="text-[10px] text-slate-400">
                            Type: {due.type}
                          </span>
                        </div>
                      </td>

                      {/* Oldest Due Date */}
                      <td className="py-4 px-6 text-xs text-slate-600">
                        {formatDate(due.dueDate)}
                      </td>

                      {/* Latest Due Date */}
                      <td className="py-4 px-6 text-xs text-slate-600">
                        {due.status.replaceAll("_", " ")}
                      </td>

                      {/* Actions */}
                      <td className="py-4 px-6 text-right">
                        {balancePaise > 0 && <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => setSelectedResidentForPayment({ ...due.resident, id: due.residentId, billingRecordId: due.id })}
                            className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition cursor-pointer"
                          >
                            <Zap className="h-3 w-3" />
                            <span>Collect</span>
                          </button>
                          {canRemind && due.paidAmount === 0 && <button
                            onClick={() => { if (confirm("Waive this unpaid charge?")) waive.mutate(due.id); }} disabled={waive.isPending}
                            className="workspace-button"
                          >Waive</button>}
                        </div>}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
      {(page > 1 || duesData?.meta.hasMore) && <div className="flex justify-end gap-2">
        <button className="workspace-button" disabled={page === 1} onClick={() => setPagination({ scope, page: page - 1 })}>Previous</button>
        <button className="workspace-button" disabled={!duesData?.meta.hasMore} onClick={() => setPagination({ scope, page: page + 1 })}>Next</button>
      </div>}
      </>}
    </div>
  );
}
