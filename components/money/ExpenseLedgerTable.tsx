"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ChevronDown, ChevronUp, Edit3, Plus, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api/client";
import { usePropertyStore, useUiStore } from "@/lib/store";
import { useDebouncedValue } from "@/lib/use-debounced-value";
import { formatDate, formatINR } from "@/lib/utils";
import { ExpenseEditor, type ExpenseRecord } from "../drawers/AddExpenseModal";
import KpiStrip, { type KpiStripItem } from "../layout/KpiStrip";
import DateRangePicker, { type DateRangeValue } from "../layout/DateRangePicker";
import { SmoothCollapse } from "../motion/MotionPrimitives";
import { QueryError, Skeleton } from "../layout/WorkspaceUI";

export default function ExpenseLedgerTable() {
  const { selectedPropertyId } = usePropertyStore();
  const { setAddExpenseOpen } = useUiStore();
  const queryClient = useQueryClient();
  const propertyId = selectedPropertyId ?? undefined;

  const [overviewOpen, setOverviewOpen] = useState(true);
  const [kpiKey, setKpiKey] = useState<string | null>(null);
  const [categoryId, setCategoryId] = useState("");
  const [paymentMode, setPaymentMode] = useState("");
  const [dateRange, setDateRange] = useState<DateRangeValue>({
    preset: "ALL",
    startDate: "",
    endDate: "",
  });
  const startDate = dateRange.startDate;
  const endDate = dateRange.endDate;
  const [search, setSearch] = useState("");
  const term = useDebouncedValue(search.trim().toLowerCase());
  const [editing, setEditing] = useState<ExpenseRecord>();

  const scope = JSON.stringify([propertyId, categoryId, paymentMode, startDate, endDate, kpiKey]);
  const [pagination, setPagination] = useState({ scope: "", page: 1 });
  const page = pagination.scope === scope ? pagination.page : 1;

  const categoriesQuery = useQuery({
    queryKey: ["expenses", "categories"],
    queryFn: api.expenses.listCategories,
  });

  const summary = useQuery({
    queryKey: ["money", "summary", propertyId],
    queryFn: ({ signal }) => api.money.summary(propertyId, signal),
  });

  const expensesQuery = useQuery({
    queryKey: ["expenses", propertyId, categoryId, paymentMode, startDate, endDate, page],
    queryFn: () =>
      api.expenses.list({
        propertyId,
        categoryId: categoryId || undefined,
        paymentMode: paymentMode || undefined,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
        page,
        limit: 25,
      }),
  });

  const deleteExpenseMutation = useMutation({
    mutationFn: (id: string) => api.expenses.delete(id),
    onSuccess: () => {
      toast.success("Expense voucher removed");
      queryClient.invalidateQueries({ queryKey: ["expenses"] });
      void queryClient.invalidateQueries({ queryKey: ["money"] });
      queryClient.invalidateQueries({ queryKey: ["dashboardMetrics"] });
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to delete expense");
    },
  });

  const rawExpenses = expensesQuery.data?.data ?? [];
  const expenses = rawExpenses.filter((e: any) => {
    if (kpiKey) {
      const catName = (e.category?.name ?? "").toLowerCase();
      if (kpiKey === "salary" && !catName.includes("salary")) return false;
      if (kpiKey === "rent" && !catName.includes("rent")) return false;
      if (kpiKey === "electricity" && !catName.includes("electric")) return false;
      if (kpiKey === "maintenance" && !catName.includes("maint")) return false;
    }
    if (!term) return true;
    return (
      e.description?.toLowerCase().includes(term) ||
      e.category?.name?.toLowerCase().includes(term) ||
      e.paidBy?.toLowerCase().includes(term) ||
      e.paidTo?.toLowerCase().includes(term)
    );
  });

  const s = summary.data;
  const kpiItems: KpiStripItem[] = [
    { key: "month", label: "This Month Expense", value: formatINR(s?.monthExpenses ?? 0), tone: "danger" },
    { key: "total", label: "Total Expenses", value: formatINR(s?.totalExpenses ?? s?.monthExpenses ?? 0), tone: "neutral" },
    { key: "salary", label: "Salary Expense", value: formatINR(s?.salaryExpenses ?? 0), tone: "primary" },
    { key: "rent", label: "Rent Expense", value: formatINR(s?.rentExpenses ?? 0), tone: "warning" },
    { key: "electricity", label: "Electricity Expense", value: formatINR(s?.electricityExpenses ?? 0), tone: "warning" },
    { key: "maintenance", label: "Maintenance Expense", value: formatINR(s?.maintenanceExpenses ?? 0), tone: "primary" },
  ];

  return (
    <div className="space-y-4 pb-12">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setOverviewOpen((v) => !v)}
          className="inline-flex items-center gap-1.5 text-lg sm:text-xl font-bold text-slate-900 cursor-pointer"
        >
          <span>Expense Overview</span>
          {overviewOpen ? <ChevronUp className="h-4 w-4 text-slate-500" /> : <ChevronDown className="h-4 w-4 text-slate-500" />}
        </button>

        <div className="flex flex-wrap items-center gap-2.5 flex-1 justify-end">
          <label className="workspace-search max-w-xs">
            <Search className="h-4 w-4" />
            <input
              aria-label="Search expenses"
              placeholder="Search description, paid to..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </label>
          <button
            type="button"
            onClick={() => setAddExpenseOpen(true)}
            className="workspace-button primary"
          >
            <Plus className="h-4 w-4" />
            <span>Add an Expense</span>
          </button>
        </div>
      </div>

      <SmoothCollapse open={overviewOpen}>
        <KpiStrip
          items={kpiItems}
          activeKey={kpiKey}
          onSelect={(key) => setKpiKey(key === "total" ? null : key)}
        />
      </SmoothCollapse>

      {/* Filters Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <p className="text-sm sm:text-base font-bold text-slate-900 tabular-nums">
          {formatINR(expenses.reduce((sum: number, e: any) => sum + (e.amount || 0), 0))}{" "}
          <span className="text-slate-400 font-normal">/</span> {expenses.length} Results
        </p>

        <div className="flex flex-wrap items-center gap-2">
          <DateRangePicker
            ariaLabel="Expense Date Range"
            value={dateRange}
            onChange={setDateRange}
          />
          <select
            aria-label="Expense category"
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 cursor-pointer"
          >
            <option value="">All Categories</option>
            {(categoriesQuery.data ?? []).map((cat: any) => (
              <option key={cat.id} value={cat.id}>{cat.name}</option>
            ))}
          </select>
          <select
            aria-label="Payment mode"
            value={paymentMode}
            onChange={(e) => setPaymentMode(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 cursor-pointer"
          >
            <option value="">All Modes</option>
            <option value="CASH">Cash</option>
            <option value="UPI">UPI</option>
            <option value="BANK_TRANSFER">Bank Transfer</option>
            <option value="CHEQUE">Cheque</option>
          </select>
        </div>
      </div>

      {expensesQuery.error && (
        <QueryError error={expensesQuery.error} retry={() => void expensesQuery.refetch()} />
      )}
      {expensesQuery.isPending && <Skeleton count={4} />}

      {expensesQuery.isSuccess && expenses.length === 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <p className="text-sm font-bold text-slate-800">No expense vouchers found</p>
          <p className="mt-1 text-xs text-slate-500">
            Click &quot;Add an Expense&quot; to record property operating expenses.
          </p>
        </div>
      )}

      {expenses.length > 0 && (
        <>
          <div className="hidden lg:block rounded-2xl border border-slate-200/90 bg-white shadow-2xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="py-3.5 px-5">Paid On</th>
                    <th className="py-3.5 px-5">Category</th>
                    <th className="py-3.5 px-5">Description</th>
                    <th className="py-3.5 px-5">Amount</th>
                    <th className="py-3.5 px-5">Payment Mode</th>
                    <th className="py-3.5 px-5">Paid By / To</th>
                    <th className="py-3.5 px-5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {expenses.map((e: any) => (
                    <tr key={e.id} className="hover:bg-[var(--secondary)]/35 transition">
                      <td className="py-3.5 px-5 text-xs font-medium text-slate-600">
                        {formatDate(e.expenseDate)}
                      </td>
                      <td className="py-3.5 px-5">
                        <span className="inline-flex items-center rounded-full bg-[var(--accent)] px-2.5 py-0.5 text-xs font-semibold text-[var(--accent-foreground)]">
                          {e.category?.name || "Operational"}
                        </span>
                      </td>
                      <td className="py-3.5 px-5 font-medium text-slate-800 max-w-xs truncate">
                        {e.description}
                      </td>
                      <td className="py-3.5 px-5 font-bold text-rose-600 tabular-nums">
                        {formatINR(e.amount)}
                      </td>
                      <td className="py-3.5 px-5 text-xs text-slate-700">
                        {e.paymentMode?.replaceAll("_", " ")}
                      </td>
                      <td className="py-3.5 px-5 text-xs text-slate-600">
                        {[e.paidBy, e.paidTo].filter(Boolean).join(" → ") || "—"}
                      </td>
                      <td className="py-3.5 px-5">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setEditing(e)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                          >
                            <Edit3 className="h-3.5 w-3.5" /> Edit
                          </button>
                          <button
                            type="button"
                            aria-label="Delete expense"
                            disabled={deleteExpenseMutation.isPending}
                            onClick={() => {
                              if (confirm("Delete this expense voucher?")) {
                                deleteExpenseMutation.mutate(e.id);
                              }
                            }}
                            className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50 transition cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="grid gap-3 lg:hidden">
            {expenses.map((e: any) => (
              <div key={e.id} className="rounded-2xl border border-slate-200/90 bg-white p-4 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="inline-flex rounded-full bg-[var(--accent)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--accent-foreground)]">
                      {e.category?.name || "Operational"}
                    </span>
                    <p className="mt-1.5 text-sm font-bold text-slate-900">{e.description}</p>
                    <p className="text-xs text-slate-500">{formatDate(e.expenseDate)} · {e.paymentMode?.replaceAll("_", " ")}</p>
                  </div>
                  <strong className="text-base font-bold text-rose-600 tabular-nums">
                    {formatINR(e.amount)}
                  </strong>
                </div>
                <div className="flex justify-end gap-2 pt-1">
                  <button type="button" onClick={() => setEditing(e)} className="workspace-button !min-h-8 text-xs">Edit</button>
                  <button
                    type="button"
                    onClick={() => { if (confirm("Delete this expense voucher?")) deleteExpenseMutation.mutate(e.id); }}
                    className="workspace-button !min-h-8 text-xs text-rose-600"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {(page > 1 || expensesQuery.data?.meta.hasMore) && (
        <div className="flex justify-end gap-2">
          <button
            type="button"
            className="workspace-button"
            disabled={page === 1}
            onClick={() => setPagination({ scope, page: page - 1 })}
          >
            Previous
          </button>
          <button
            type="button"
            className="workspace-button"
            disabled={!expensesQuery.data?.meta.hasMore}
            onClick={() => setPagination({ scope, page: page + 1 })}
          >
            Next
          </button>
        </div>
      )}

      {editing && <ExpenseEditor expense={editing} close={() => setEditing(undefined)} />}
    </div>
  );
}
