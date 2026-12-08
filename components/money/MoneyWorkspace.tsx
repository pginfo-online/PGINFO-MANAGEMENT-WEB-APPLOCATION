"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight, Wallet } from "lucide-react";
import { api } from "@/lib/api/client";
import { usePropertyStore, useUiStore } from "@/lib/store";
import { formatINR } from "@/lib/utils";
import KpiStrip, { type KpiStripItem } from "../layout/KpiStrip";
import { PageHeading, QueryError, Skeleton } from "../layout/WorkspaceUI";

export default function MoneyWorkspace() {
  const propertyId = usePropertyStore((state) => state.selectedPropertyId) ?? undefined;
  const setReceivePaymentOpen = useUiStore((state) => state.setReceivePaymentOpen);
  const summary = useQuery({
    queryKey: ["money", "summary", propertyId],
    queryFn: ({ signal }) => api.money.summary(propertyId, signal),
  });
  const s = summary.data;
  const kpiItems: KpiStripItem[] = [
    { key: "dues", label: "All Outstanding Dues", value: formatINR(s?.allDues ?? 0), tone: "danger" },
    { key: "monthCol", label: "Month Collection", value: formatINR(s?.monthCollection ?? 0), tone: "success" },
    { key: "monthExp", label: "Month Expenses", value: formatINR(s?.monthExpenses ?? 0), tone: "warning" },
    { key: "todayCol", label: "Today's Collection", value: formatINR(s?.todayCollection ?? 0), tone: "success" },
    { key: "rentCol", label: "Rent Collection", value: formatINR(s?.monthRentCollection ?? 0), tone: "primary" },
    { key: "disputed", label: `Disputed (${s?.reconciliationCount ?? 0})`, value: formatINR(s?.reconciliationAmount ?? 0), tone: "danger" },
  ];

  return (
    <div className="space-y-5 pb-12">
      <PageHeading
        title="Money Overview"
        description="Review dues, collections, expenses, and settlements."
        action={
          <button className="workspace-button primary" onClick={() => setReceivePaymentOpen(true)}>
            <Wallet className="size-4" /> Record payment
          </button>
        }
      />
      {summary.isPending && <Skeleton layout="metrics" />}
      {summary.error && <QueryError error={summary.error} retry={() => void summary.refetch()} />}
      {s && (
        <>
          <KpiStrip items={kpiItems} activeKey={null} onSelect={() => {}} />
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              ["Outstanding dues", s.allDues, "/money/dues"],
              ["Collections this month", s.monthCollection, "/money/collection"],
              ["Expenses this month", s.monthExpenses, "/money/expense"],
              [`Disputed payments (${s.reconciliationCount})`, s.reconciliationAmount, "/money/collection?status=DISPUTED"],
            ].map(([label, amount, href]) => (
              <Link href={String(href)} className="workspace-card interactive p-5" key={label}>
                <span className="flex justify-between gap-2 text-sm text-slate-600">
                  {label}
                  <ArrowUpRight className="size-4 shrink-0" />
                </span>
                <strong className="mt-3 block text-2xl tabular-nums">{formatINR(Number(amount))}</strong>
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
