"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api } from "@/lib/api/client";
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

export default function TenantAutopay({ tenant, active }: { tenant: Tenant; active: boolean }) {
  const client = useQueryClient();
  const key = ["mandates", tenant.id];
  const mandates = useQuery({ queryKey: key, queryFn: () => api.autopay.list(tenant.id) });
  const mandate = mandates.data?.data.find((row) => row.propertyId === tenant.propertyId && activeStatuses.includes(row.status));
  const invite = mandate && ["CREATED", "PENDING"].includes(mandate.status) && (!mandate.cashfreeSubscriptionId || mandate.gatewayStatusAt)
    ? mandate.shortUrl
    : undefined;
  const canCreate = active && (tenant.rentalFrequencyMonths ?? 1) === 1 &&
    (!mandate || (mandate.status === "CREATED" && mandate.cashfreeSubscriptionId && !mandate.gatewayStatusAt));
  const create = useMutation({
    mutationFn: (form: FormData) => api.autopay.create({
      tenantId: tenant.id,
      rentAmount: tenant.monthlyRent,
      billingDay: Number(form.get("billingDay")),
      tenureMonths: Number(form.get("tenureMonths")),
      mandateChannel: String(form.get("channel")),
    }),
    onSuccess() { void client.invalidateQueries({ queryKey: key }); },
  });
  const change = useMutation({
    mutationFn: async (kind: "cancel" | "resend") => {
      if (!mandate) return;
      if (kind === "cancel") {
        await api.autopay.cancel(mandate.id);
      } else {
        const result = await api.autopay.resend(mandate.id);
        if (!result.notificationSent) throw new Error(result.notificationError ?? "WhatsApp did not accept the invitation");
        toast.success("Invitation accepted by WhatsApp");
      }
    },
    onSuccess() { void client.invalidateQueries({ queryKey: key }); },
  });
  return <section className="workspace-card space-y-3 p-5">
    <h2 className="font-semibold">Rent AutoPay</h2>
    {mandates.isPending && <Skeleton count={2} />}
    {mandates.error && <QueryError error={mandates.error} retry={() => void mandates.refetch()} />}
    {mandates.isSuccess && <>
      {mandate && <div className="space-y-1 text-sm">
        <p>{mandate.status.replaceAll("_", " ")} · {formatINR(mandate.rentAmount)} monthly</p>
        {mandate.nextChargeDate && <p className="text-slate-600">Next charge {mandate.nextChargeDate.slice(0, 10)}</p>}
        {mandate.failureReason && <p className="text-rose-700">{mandate.failureReason}</p>}
      </div>}
      {!mandate && !canCreate && <p className="text-sm text-slate-600">AutoPay is available for active tenants on monthly rental plans.</p>}
      {canCreate && <form className="workspace-form space-y-3" onSubmit={(event) => {
        event.preventDefault();
        create.mutate(new FormData(event.currentTarget));
      }}>
        <fieldset className="space-y-3" disabled={create.isPending}>
          <label>Billing day<input type="number" name="billingDay" min={1} max={28} defaultValue={mandate?.billingDay ?? tenant.rentDueDay ?? 5} readOnly={Boolean(mandate)} required /></label>
          <label>Months<input type="number" name="tenureMonths" min={1} max={36} defaultValue={mandate?.tenureMonths ?? 11} readOnly={Boolean(mandate)} required /></label>
          <label>Authorization method<select name="channel" defaultValue={mandate?.mandateChannel ?? "UPI"}>
            <option value="UPI">UPI AutoPay</option><option value="EMANDATE">Bank e-mandate</option><option value="CARD">Card mandate</option>
          </select></label>
          <button className="workspace-button primary">{create.isPending ? "Preparing…" : "Create authorization link"}</button>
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
          <button className="workspace-button" disabled={change.isPending} onClick={() => change.mutate("resend")}>Send by WhatsApp</button>
        </>}
        <button className="workspace-button" disabled={change.isPending} onClick={() => {
          if (window.confirm("Cancel this tenant’s AutoPay mandate?")) change.mutate("cancel");
        }}>Cancel mandate</button>
      </div>}
    </>}
    {(create.error || change.error) && <p role="alert" className="text-sm text-rose-700">{(create.error ?? change.error)?.message}</p>}
  </section>;
}
