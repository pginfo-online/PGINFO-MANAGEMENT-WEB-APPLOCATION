"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api, type RentMandate } from "@/lib/api/client";
import { formatINR } from "@/lib/utils";
import { QueryError, Skeleton } from "../layout/WorkspaceUI";

type Tenant = {
  id: string;
  propertyId: string;
  monthlyRent: number;
  rentDueDay?: number | null;
  rentalFrequencyMonths?: number;
};
const activeStatuses = ["CREATED", "PENDING", "AUTHENTICATED", "ACTIVE", "PAUSED"];
const statusLabels: Record<string, string> = {
  CREATED: "Awaiting authorization", PENDING: "Waiting for bank approval",
  AUTHENTICATED: "Authorization received", ACTIVE: "Active", PAUSED: "Paused",
  REVOKED: "Canceled", COMPLETED: "Completed", EXPIRED: "Expired",
};

function describeDebit(debit: NonNullable<RentMandate["cashfreePayments"]>[number]) {
  switch (debit.status) {
    case "CONFIRMED": return "Payment received";
    case "PENDING": return debit.cashfreeChargeSentAt ? "With Cashfree" : "Preparing payment";
    case "FAILED": return "Payment did not complete. Check the dues before collecting manually.";
    case "DISPUTED": return "Payment needs review";
    case "REFUNDED": return "Refunded";
    default: return debit.status.replaceAll("_", " ").toLowerCase();
  }
}

export default function TenantAutopay({ tenant, active }: { tenant: Tenant; active: boolean }) {
  const client = useQueryClient();
  const key = ["mandates", tenant.id];
  const mandates = useQuery({ queryKey: key, queryFn: () => api.autopay.list(tenant.id) });
  const rows = mandates.data?.data;
  const running = rows?.find((row) => activeStatuses.includes(row.status));
  const mandate = running ?? rows?.[0];
  const cancellationPending = Boolean(running?.cancellationRequestedAt);
  const invite = active && running?.propertyId === tenant.propertyId ? running.shortUrl : null;
  const needsRetry = running?.status === "CREATED" && running.cashfreeSubscriptionId && !running.gatewayStatusAt;
  const canCreate = active && (tenant.rentalFrequencyMonths ?? 1) === 1 &&
    (!running || (needsRetry && !cancellationPending && running.propertyId === tenant.propertyId));
  const lastDebit = mandate?.cashfreePayments?.[0];
  const create = useMutation({
    mutationFn: (form: FormData) => api.autopay.create({
      tenantId: tenant.id,
      rentAmount: tenant.monthlyRent,
      billingDay: Number(form.get("billingDay")),
      tenureMonths: Number(form.get("tenureMonths")),
      mandateChannel: running?.mandateChannel ?? String(form.get("channel")),
    }),
    onSettled() { void client.invalidateQueries({ queryKey: key }); },
  });
  const change = useMutation({
    mutationFn: async (kind: "cancel" | "resend" | "refresh") => {
      if (!mandate) return;
      if (kind === "refresh") {
        await api.autopay.refresh(mandate.id);
      } else if (kind === "cancel") {
        await api.autopay.cancel(mandate.id);
      } else {
        const result = await api.autopay.resend(mandate.id);
        if (!result.notificationSent) throw new Error(result.notificationError ?? "WhatsApp did not accept the invitation");
        toast.success("Invitation accepted by WhatsApp");
      }
    },
    onSettled() { void client.invalidateQueries({ queryKey: key }); },
  });
  return <section className="workspace-card space-y-3 p-5">
    <h2 className="font-semibold">Rent AutoPay</h2>
    {mandates.isPending && <Skeleton count={2} />}
    {mandates.error && <QueryError error={mandates.error} retry={() => void mandates.refetch()} />}
    {mandates.isSuccess && <>
      {mandate && <div className="space-y-1 text-sm">
        <p>{cancellationPending ? "Cancellation pending" : needsRetry ? "Setup needs confirmation" : statusLabels[mandate.status] ?? mandate.status} · {formatINR(mandate.rentAmount)} monthly</p>
        <p className="text-slate-600">Day {mandate.billingDay} · {mandate.tenureMonths} months · {mandate.paidCount} payments received</p>
        {running && running.propertyId !== tenant.propertyId && <p className="text-amber-800">This mandate belongs to a previous property. Cancel it before creating a new one.</p>}
        {lastDebit && <p className="text-slate-600">Latest debit{lastDebit.cashfreeChargeDate ? " · " + lastDebit.cashfreeChargeDate.slice(0, 10) : ""} · {describeDebit(lastDebit)}</p>}
        {invite && mandate.authorizationExpiresAt && <p className="text-slate-600">Link expires {new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" }).format(new Date(mandate.authorizationExpiresAt))} IST</p>}
        {running?.status === "ACTIVE" && !cancellationPending && mandate.nextChargeDate && <p className="text-slate-600">Next charge {mandate.nextChargeDate.slice(0, 10)}</p>}
        {mandate.failureReason && <p className="text-rose-700">{mandate.failureReason}</p>}
      </div>}
      {!mandate && !canCreate && <p className="text-sm text-slate-600">AutoPay is available for active tenants on monthly rental plans.</p>}
      {canCreate && <form key={running?.id ?? "new"} className="workspace-form space-y-3" onSubmit={(event) => {
        event.preventDefault();
        create.mutate(new FormData(event.currentTarget));
      }}>
        <fieldset className="space-y-3" disabled={create.isPending}>
          <label>Billing day<input type="number" name="billingDay" min={1} max={28} defaultValue={running?.billingDay ?? Math.min(28, tenant.rentDueDay ?? 5)} readOnly={Boolean(running)} required /></label>
          <label>Months<input type="number" name="tenureMonths" min={1} max={36} defaultValue={running?.tenureMonths ?? 11} readOnly={Boolean(running)} required /></label>
          <label>Authorization method<select disabled={Boolean(running)} name="channel" defaultValue={running?.mandateChannel ?? "UPI"}>
            <option value="UPI">UPI AutoPay</option><option value="EMANDATE">Bank e-mandate</option><option value="CARD">Card mandate</option>
          </select></label>
          <button className="workspace-button primary">{create.isPending ? "Preparing…" : needsRetry ? "Retry setup" : "Create authorization link"}</button>
        </fieldset>
      </form>}
      {mandate && <div className="flex flex-wrap gap-2">
        {invite && <>
          <label className="workspace-form w-full text-sm">Authorization link
            <input readOnly value={invite} onFocus={(event) => event.target.select()} />
          </label>
          <button className="workspace-button" onClick={() => {
            if (!navigator.clipboard) {
              toast.info("Select the authorization link above to copy it.");
              return;
            }
            void navigator.clipboard.writeText(invite)
              .then(() => toast.success("Authorization link copied"))
              .catch(() => toast.error("Select the authorization link above to copy it."));
          }}>Copy setup link</button>
          {typeof navigator.share === "function" && <button className="workspace-button" onClick={() => {
            void navigator.share({ title: "PGInfo rent AutoPay setup", url: invite })
              .catch((error: Error) => { if (error.name !== "AbortError") toast.error("Sharing failed. Copy the setup link to share it."); });
          }}>Share link</button>}
          <button className="workspace-button" disabled={change.isPending} onClick={() => change.mutate("resend")}>Send by WhatsApp</button>
        </>}
        {mandate.cashfreeSubscriptionId && (running || lastDebit?.status === "PENDING") &&
          <button className="workspace-button" disabled={change.isPending} onClick={() => change.mutate("refresh")}>Refresh status</button>}
        {running && <button className="workspace-button" disabled={change.isPending} onClick={() => {
          if (cancellationPending || window.confirm("Cancel this mandate and stop scheduling future rent debits? Check the latest debit for any payment already in process.")) change.mutate("cancel");
        }}>{cancellationPending ? "Retry cancellation" : "Cancel mandate"}</button>}
      </div>}
    </>}
    {(create.error || change.error) && <p role="alert" className="text-sm text-rose-700">{(create.error ?? change.error)?.message}</p>}
  </section>;
}
