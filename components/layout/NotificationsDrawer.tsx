"use client";

import { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { useQuery } from "@tanstack/react-query";
import { Activity, Building2, Search, X } from "lucide-react";
import { api } from "@/lib/api/client";
import { usePropertyStore, useUiStore } from "@/lib/store";
import { useDebouncedValue } from "@/lib/use-debounced-value";
import { cn, formatDateTime } from "@/lib/utils";
import { QueryError, Skeleton } from "./WorkspaceUI";

const ENTITY_FILTERS = ["ALL", "Resident", "Payment", "Room", "Property", "Expense"] as const;

export default function NotificationsDrawer() {
  const { isNotificationsOpen, setNotificationsOpen, setPropertySelectorOpen } = useUiStore();
  const { selectedPropertyId, activePropertyName } = usePropertyStore();
  const [entityType, setEntityType] = useState<(typeof ENTITY_FILTERS)[number]>("ALL");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const term = useDebouncedValue(search.trim());

  const logs = useQuery({
    queryKey: ["dashboard", "notifications", entityType, term, page],
    queryFn: ({ signal }) =>
      api.dashboard.notifications({ entityType, search: term, page, limit: 20 }, signal),
    enabled: isNotificationsOpen,
  });

  const rows = logs.data?.data ?? [];

  return (
    <Dialog.Root open={isNotificationsOpen} onOpenChange={setNotificationsOpen}>
      <Dialog.Portal>
        <Dialog.Overlay className="workspace-overlay" />
        <Dialog.Content className="workspace-drawer fixed top-0 right-0 bottom-0 z-70 flex w-full sm:w-[440px] flex-col border-l border-slate-200 bg-white shadow-2xl outline-none">
          <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
            <div>
              <Dialog.Title className="text-base font-bold text-slate-900">
                Notifications & Activity Logs
              </Dialog.Title>
              <Dialog.Description className="text-xs text-slate-500 mt-0.5">
                Real-time workspace audit feed
              </Dialog.Description>
            </div>
            <Dialog.Close
              aria-label="Close notifications"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 transition cursor-pointer"
            >
              <X className="h-4 w-4" />
            </Dialog.Close>
          </div>

          <div className="border-b border-slate-200 px-5 py-3 space-y-3 bg-slate-50/60">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-600 truncate">
                Scope: <strong className="text-slate-900">{selectedPropertyId ? activePropertyName : "All Properties"}</strong>
              </span>
              <button
                type="button"
                onClick={() => {
                  setNotificationsOpen(false);
                  setPropertySelectorOpen(true);
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-[var(--primary)] hover:bg-[var(--secondary)] transition cursor-pointer shrink-0"
              >
                <Building2 className="h-3.5 w-3.5" /> Switch property
              </button>
            </div>

            <label className="workspace-search">
              <Search className="h-4 w-4" />
              <input
                aria-label="Search logs"
                placeholder="Search logs..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
              />
            </label>

            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {ENTITY_FILTERS.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => {
                    setEntityType(item);
                    setPage(1);
                  }}
                  className={cn(
                    "shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold transition cursor-pointer",
                    entityType === item
                      ? "bg-[var(--primary)] text-white"
                      : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
                  )}
                >
                  {item === "ALL" ? "All" : item}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
            {logs.isPending && <Skeleton count={5} />}
            {logs.error && <QueryError error={logs.error} retry={() => void logs.refetch()} />}

            {logs.isSuccess && rows.length === 0 && (
              <p className="py-10 text-center text-sm text-slate-500">
                No activity notifications match this filter.
              </p>
            )}

            {rows.map((entry) => (
              <div
                key={entry.id}
                className="flex items-start gap-3 rounded-2xl border border-slate-200/80 bg-white p-3.5 hover:border-slate-300 transition"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--accent)] text-[var(--accent-foreground)]">
                  <Activity className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-slate-900 capitalize">
                    {entry.action.replaceAll(/[._]/g, " ")}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    {entry.actor || "System"}
                    {entry.entityType ? ` · ${entry.entityType}` : ""}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-400">
                    {formatDateTime(entry.createdAt)}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {(page > 1 || logs.data?.meta.hasMore) && (
            <div className="border-t border-slate-200 px-5 py-3 flex justify-end gap-2">
              <button
                type="button"
                disabled={page === 1}
                onClick={() => setPage((p) => p - 1)}
                className="workspace-button"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={!logs.data?.meta.hasMore}
                onClick={() => setPage((p) => p + 1)}
                className="workspace-button"
              >
                Next
              </button>
            </div>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
