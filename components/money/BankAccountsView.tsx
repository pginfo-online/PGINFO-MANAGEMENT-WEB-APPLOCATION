"use client";

import { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Info, Landmark, Link2, RefreshCw, X } from "lucide-react";
import { toast } from "sonner";
import { api, ApiError, authStorage } from "@/lib/api/client";
import { formatINR } from "@/lib/utils";
import { usePropertyStore } from "@/lib/store";
import { PageHeading, QueryError, Skeleton } from "../layout/WorkspaceUI";

export default function BankAccountsView() {
  const propertyId = usePropertyStore((state) => state.selectedPropertyId) ?? undefined;
  const [onboarding, setOnboarding] = useState<{ id: string; businessType?: string }>();
  const [addBank, setAddBank] = useState(false);
  const [bankScope, setBankScope] = useState<string>();
  const [selection, setSelection] = useState<{ id: string; name: string }>();
  const [pagination, setPagination] = useState({ propertyId, page: 1 });
  const page = pagination.propertyId === propertyId ? pagination.page : 1;
  const accounts = useQuery({
    queryKey: ["payouts", propertyId, page],
    queryFn: ({ signal }) => api.payouts.list({ propertyId, page }, signal),
  });
  const client = useQueryClient();
  const canManage = ["OWNER", "ADMIN"].includes(authStorage.getUser()?.activeOrganizationRole ?? "");
  const commission = useQuery({ queryKey: ["payouts", "commission"], queryFn: api.payouts.commission, enabled: canManage });
  const refresh = useMutation({
    mutationFn: api.payouts.refreshCashfree,
    onSuccess() {
      void client.invalidateQueries({ queryKey: ["payouts"] });
      toast.success("Verification status updated");
    },
    onError(error) { toast.error(error.message); },
  });
  return (
    <>
      <PageHeading title="Bank accounts" description="Manage Cashfree settlement accounts and property links." />
      <div className="mb-4 flex items-center gap-2 rounded-2xl border border-[var(--border)] bg-[var(--secondary)]/70 px-4 py-2.5 text-xs font-medium text-slate-700">
        <Info className="h-4 w-4 shrink-0 text-[var(--primary)]" />
        <span>This section always includes all your properties across the workspace.</span>
      </div>
      {canManage && <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-600">
          Rent commission {commission.data?.policy
            ? commission.data.policy.type === "EXEMPT" ? "exempt"
              : commission.data.policy.type === "PERCENTAGE" ? `${commission.data.policy.value / 100}%`
              : `₹${(commission.data.policy.value / 100).toFixed(2)} per payment`
            : commission.isSuccess ? "awaiting configuration" : ""}
        </p>
        <button className="workspace-button primary" onClick={() => { setBankScope(propertyId); setAddBank(true); }}>Add bank account</button>
      </div>}
      {accounts.isPending && <Skeleton layout="cards" />}
      {accounts.error && <QueryError error={accounts.error} retry={() => void accounts.refetch()} />}
      {accounts.isSuccess && !accounts.data.data.length && <p className="workspace-card p-6 text-sm text-slate-600">No payout accounts are linked in this view.</p>}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {accounts.data?.data.map((account) => (
          <article className="workspace-card p-5" key={account.id}>
            <div className="flex items-center justify-between gap-3"><span className="workspace-icon-tile"><Landmark className="size-5" /></span><span className="workspace-tag">{account.cashfreeVendorStatus?.replaceAll("_", " ") ?? "Cashfree setup needed"}</span></div>
            <h2 className="mt-4 text-lg font-semibold">{account.beneficiaryName || account.businessName}</h2>
            <p className="mt-1 text-sm text-slate-600">{account.accountNumberMasked} · {account.ifscCode}</p>
            <p className="mt-2 text-sm text-slate-600">{account.property?.name ?? "Organization default"} · KYC {account.kycStatus.replaceAll("_", " ")}</p>
            {canManage && <div className="mt-4 flex flex-wrap gap-2">
              <button className="workspace-button" onClick={() => setSelection({ id: account.id, name: account.beneficiaryName || account.businessName })}><Link2 className="size-4" /> Link property</button>
              {account.cashfreeVendorId
                ? <button className="workspace-button" disabled={refresh.isPending} onClick={() => refresh.mutate(account.id)}><RefreshCw className="size-4" /> Refresh Cashfree status</button>
                : <button className="workspace-button" onClick={() => setOnboarding({ id: account.id, businessType: account.businessType })}>Set up Cashfree</button>}
            </div>}
          </article>
        ))}
      </div>
      {(page > 1 || accounts.data?.meta.hasMore) && <div className="mt-5 flex justify-end gap-2"><button className="workspace-button" disabled={page === 1} onClick={() => setPagination({ propertyId, page: page - 1 })}>Previous</button><button className="workspace-button" disabled={!accounts.data?.meta.hasMore} onClick={() => setPagination({ propertyId, page: page + 1 })}>Next</button></div>}
      {addBank && <SettlementForm title="Add bank account" close={() => setAddBank(false)} withBankDetails
        description={bankScope ? "Step 1 of 2 · Settlement account for the selected property" : "Step 1 of 2 · Organization default settlement account"}
        fields={[
          ["ownerName", "Account holder name"], ["businessName", "Registered business or proprietor name"], ["email", "Settlement email", "email"],
          ["phone", "Indian mobile number", "tel"], ["accountNumber", "Account number"], ["confirmAccountNumber", "Confirm account number"], ["ifscCode", "IFSC"],
        ]} save={async ({ confirmAccountNumber, ...values }) => {
          if (values.accountNumber !== confirmAccountNumber) throw new Error("Account numbers must match.");
          const account = await api.payouts.createAccount({ ...values, propertyId: bankScope });
          toast.success(account.alreadyExisted ? "Using the existing settlement account" : "Bank account saved");
          if (!account.cashfreeVendorId) setOnboarding({ id: account.id, businessType: account.businessType });
        }} />}
      {onboarding && <SettlementForm title="Verify with Cashfree" close={() => setOnboarding(undefined)}
        description="Step 2 of 2 · Use the PAN registered to this account."
        accountType={onboarding.businessType && onboarding.businessType !== "individual" ? "BUSINESS" : "INDIVIDUAL"}
        fields={[
          ["pan", "PAN"], ["business_type", "Line of business", "text", false, "Real Estate, Housing, Rentals"], ["gst", "GSTIN (if applicable)", "text", true],
        ]} save={(values) => api.payouts.onboardCashfree(onboarding.id, {
          pan: values.pan, account_type: values.account_type,
          business_type: values.business_type, gst: values.gst || undefined,
        })} />}
      {canManage && <OwnerRentCollections />}
      {selection && <LinkProperty account={selection} close={() => setSelection(undefined)} />}
    </>
  );
}

function OwnerRentCollections() {
  const [page, setPage] = useState(1);
  const collections = useQuery({
    queryKey: ["payouts", "cashfree-collections", page],
    queryFn: ({ signal }) => api.payouts.cashfreeCollections(page, signal),
    refetchInterval: 30_000,
  });
  const summary = collections.data?.summary;
  const owner = (status?: string) => summary?.splits.filter((row) => !status || row.status === status)
    .reduce((total, row) => total + (row._sum.ownerAmount ?? 0), 0) ?? 0;
  const totals = [
    ["Owner earnings before refunds", owner()],
    ["Bank settlements completed", summary?.bankSettlements.find((row) => row.status === "COMPLETED")?.amount ?? 0],
    ["Pending", owner("PENDING")], ["Processing", owner("PROCESSING")],
    ["Failed settlements", owner("FAILED")], ["Reversed settlements", owner("REVERSED")],
  ] as const;

  return <section className="mt-8 space-y-4">
    <h2 className="text-xl font-semibold">Cashfree rent and settlements</h2>
    {collections.error && <QueryError error={collections.error} retry={() => void collections.refetch()} />}
    {collections.isPending && <Skeleton count={2} />}
    {summary && collections.data && <>
      <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {totals.map(([title, total]) => <div className="workspace-card p-4" key={title}>
          <dt className="text-sm text-slate-600">{title}</dt><dd className="mt-1 font-semibold">{formatINR(total)}</dd>
        </div>)}
      </dl>
      <div className="workspace-card overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b"><tr>{["Tenant", "Payment", "Amount", "Refunded", "Settlement"].map((name) => <th className="p-3" key={name}>{name}</th>)}</tr></thead>
          <tbody>{collections.data.data.map((row) => <tr className="border-b last:border-0" key={row.id}>
            <td className="p-3">{row.resident.firstName}</td><td className="p-3">{row.status}</td>
            <td className="p-3">{formatINR(row.amount)}</td><td className="p-3">{formatINR(row.gatewayRefundedAmount)}</td>
            <td className="p-3">{row.capturedAt ? row.cashfreeSplit?.status ?? "—" : "—"}</td>
          </tr>)}
          {!collections.data.data.length && <tr><td className="p-3" colSpan={5}>No Cashfree rent payments yet.</td></tr>}</tbody>
        </table>
      </div>
      {(page > 1 || collections.data.meta.hasMore) && <div className="flex justify-end gap-2">
        <button className="workspace-button" disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</button>
        <button className="workspace-button" disabled={!collections.data.meta.hasMore} onClick={() => setPage(page + 1)}>Next</button>
      </div>}
    </>}
  </section>;
}

const bankPatterns: Record<string, string> = {
  accountNumber: "[0-9]{9,18}",
  confirmAccountNumber: "[0-9]{9,18}",
  ifscCode: "[A-Za-z]{4}0[A-Za-z0-9]{6}",
  phone: "(?:[+]91|91)?[6-9][0-9]{9}",
  pan: "[A-Za-z]{5}[0-9]{4}[A-Za-z]",
  gst: "[0-9]{2}[A-Za-z]{5}[0-9]{4}[A-Za-z][A-Za-z0-9]{3}",
};
function SettlementForm({ title, description, fields, withBankDetails, accountType, save, close }: {
  title: string;
  description: string;
  fields: [string, string, string?, boolean?, string?][];
  withBankDetails?: boolean;
  accountType?: "INDIVIDUAL" | "BUSINESS";
  save: (data: Record<string, string>) => Promise<unknown>;
  close: () => void;
}) {
  const client = useQueryClient();
  const mutation = useMutation({
    mutationFn: (form: FormData) => save(Object.fromEntries(
      Array.from(form.entries(), ([key, value]) => [key, String(value).trim()]),
    )),
    onSuccess() {
      void client.invalidateQueries({ queryKey: ["payouts"] });
      close();
    },
  });
  return <Dialog.Root open onOpenChange={(open) => { if (!open && !mutation.isPending) close(); }}>
    <Dialog.Portal>
      <Dialog.Overlay className="workspace-overlay" />
      <Dialog.Content className="workspace-dialog">
        <div className="flex items-start justify-between gap-3">
          <div><Dialog.Title className="text-xl font-semibold">{title}</Dialog.Title>
            <Dialog.Description className="mt-1 text-sm text-slate-600">{description}</Dialog.Description></div>
          <Dialog.Close className="workspace-icon" aria-label="Close bank form" disabled={mutation.isPending}><X className="size-5" /></Dialog.Close>
        </div>
        <form className="workspace-form mt-4 space-y-3" onSubmit={(event) => {
          event.preventDefault();
          mutation.mutate(new FormData(event.currentTarget));
        }}>
          <fieldset disabled={mutation.isPending} className="grid gap-3 sm:grid-cols-2">
            {withBankDetails && <label className="sm:col-span-2">Legal account type<select name="businessType">
              <option value="individual">Individual</option><option value="proprietorship">Proprietorship</option><option value="partnership">Partnership</option><option value="llp">LLP</option><option value="private_limited">Private limited</option>
            </select></label>}
            {accountType && <label className="sm:col-span-2">Cashfree account type<select name="account_type" defaultValue={accountType}><option value="INDIVIDUAL">Individual</option><option value="BUSINESS">Business</option></select></label>}
            {fields.map(([name, label, type, optional, defaultValue]) => <label key={name}>{label}
              <input name={name} type={type ?? "text"} required={!optional} defaultValue={defaultValue} autoComplete="off"
                inputMode={name.toLowerCase().includes("accountnumber") ? "numeric" : undefined} pattern={bankPatterns[name]} />
            </label>)}
          </fieldset>
          {mutation.error && <p role="alert" className="text-sm text-rose-700">
            {mutation.error instanceof ApiError && typeof mutation.error.data?.errors?.[0]?.message === "string"
              ? mutation.error.data.errors[0].message
              : mutation.error.message}
          </p>}
          <div className="flex justify-end gap-2">
            <Dialog.Close className="workspace-button" disabled={mutation.isPending}>{accountType ? "Finish later" : "Cancel"}</Dialog.Close>
            <button className="workspace-button primary" disabled={mutation.isPending}>{mutation.isPending ? "Submitting…" : accountType ? "Verify account" : "Save bank details"}</button>
          </div>
        </form>
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>;
}

function LinkProperty({ account, close }: { account: { id: string; name: string }; close: () => void }) {
  const client = useQueryClient();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const properties = useQuery({
    queryKey: ["properties", "payout-picker", search, page],
    queryFn: () => api.properties.list({ search: search.trim(), page }),
  });
  const link = useMutation({
    mutationFn: (propertyId: string | null) => api.payouts.link(account.id, propertyId),
    onSuccess() {
      void client.invalidateQueries({ queryKey: ["payouts"] });
      toast.success("Payout account link updated");
      close();
    },
  });
  return (
    <Dialog.Root open onOpenChange={(open) => { if (!open && !link.isPending) close(); }}>
      <Dialog.Portal>
        <Dialog.Overlay className="workspace-overlay" />
        <Dialog.Content className="workspace-dialog">
          <div className="flex justify-between gap-3"><div><Dialog.Title className="text-xl font-semibold">Link payout account</Dialog.Title><Dialog.Description className="mt-1 text-sm text-slate-600">{account.name}</Dialog.Description></div><Dialog.Close className="workspace-icon" disabled={link.isPending} aria-label="Close property picker"><X className="size-5" /></Dialog.Close></div>
          <label className="workspace-search my-4"><input aria-label="Search properties" placeholder="Search properties" value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} /></label>
          {properties.isPending && <Skeleton count={3} />}
          {properties.error && <QueryError error={properties.error} retry={() => void properties.refetch()} />}
          <div className="space-y-2">
            <button className="property-option" disabled={link.isPending} onClick={() => link.mutate(null)}>Use as organization default</button>
            {properties.data?.data.map((property) => <button className="property-option" key={property.id} disabled={link.isPending} onClick={() => link.mutate(property.id)}>{property.name}</button>)}
          </div>
          {(page > 1 || properties.data?.meta.hasMore) && <div className="mt-4 flex justify-end gap-2"><button className="workspace-button" disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</button><button className="workspace-button" disabled={!properties.data?.meta.hasMore} onClick={() => setPage(page + 1)}>Next</button></div>}
          {link.error && <p role="alert" className="mt-4 text-sm text-rose-700">{link.error.message}</p>}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
