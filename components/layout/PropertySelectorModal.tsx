"use client";

import { useMemo, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { useQuery } from "@tanstack/react-query";
import { Building2, Check, Layers, MapPin, Plus, Search, X } from "lucide-react";
import { api } from "@/lib/api/client";
import { useDebouncedValue } from "@/lib/use-debounced-value";
import { usePropertyStore, useUiStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { QueryError, Skeleton } from "./WorkspaceUI";

type GroupingTab = "Property" | "Area" | "Groups";

export default function PropertySelectorModal() {
  const { isPropertySelectorOpen, setPropertySelectorOpen, setAddPropertyOpen } = useUiStore();
  const { selectedPropertyId, setSelectedPropertyId } = usePropertyStore();
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState<GroupingTab>("Property");
  const term = useDebouncedValue(search.trim());

  const properties = useQuery({
    queryKey: ["properties", "picker-full", term],
    queryFn: () => api.properties.list({ search: term, page: 1, limit: 50 }),
    staleTime: 60_000,
    enabled: isPropertySelectorOpen,
  });

  const rows = useMemo(() => properties.data?.data ?? [], [properties.data?.data]);
  const totalBeds = rows.reduce((sum: number, p: any) => sum + (p.totalBeds ?? 0), 0);
  const totalTenants = rows.reduce((sum: number, p: any) => sum + (p.activeTenants ?? 0), 0);

  const grouped = useMemo(() => {
    const map = new Map<string, typeof rows>();
    for (const item of rows) {
      const key =
        tab === "Property"
          ? item.city || "Other Cities"
          : tab === "Area"
            ? item.addressLine2 || item.city || "General Area"
            : item.type.replaceAll("_", " ");
      const existing = map.get(key) ?? [];
      existing.push(item);
      map.set(key, existing);
    }
    return Array.from(map.entries());
  }, [rows, tab]);

  function select(id: string | null, name?: string) {
    setSelectedPropertyId(id, name);
    setPropertySelectorOpen(false);
  }

  return (
    <Dialog.Root open={isPropertySelectorOpen} onOpenChange={setPropertySelectorOpen}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-60 bg-slate-950/35 backdrop-blur-[1px] backdrop-enter" />
        <Dialog.Content className="drawer-left-enter fixed top-[var(--app-header-height)] bottom-0 left-0 lg:left-[68px] z-65 flex w-full sm:w-[440px] flex-col border-r border-slate-200 bg-white shadow-2xl outline-none">
          {/* Drawer Header */}
          <div className="flex items-center justify-between gap-3 border-b border-slate-200 bg-[var(--secondary)]/60 px-5 py-4">
            <div>
              <Dialog.Title className="text-base font-bold text-slate-900">
                Select Property
              </Dialog.Title>
              <Dialog.Description className="text-xs text-slate-500 mt-0.5">
                {rows.length} {rows.length === 1 ? "property" : "properties"} · {totalBeds} Beds · {totalTenants} Tenants
              </Dialog.Description>
            </div>
            <Dialog.Close
              aria-label="Close property selector"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 transition cursor-pointer"
            >
              <X className="h-4 w-4" />
            </Dialog.Close>
          </div>

          {/* Search & Grouping Tabs */}
          <div className="border-b border-slate-200 px-5 pt-3.5 pb-3 space-y-3">
            <label className="workspace-search">
              <Search className="h-4 w-4" />
              <input
                aria-label="Search Properties"
                placeholder="Search Properties..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </label>

            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex rounded-xl bg-slate-100 p-1">
                {(["Property", "Area", "Groups"] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTab(t)}
                    className={cn(
                      "rounded-lg px-3 py-1 text-xs font-semibold transition cursor-pointer",
                      tab === t
                        ? "bg-white text-[var(--primary)] shadow-2xs"
                        : "text-slate-600 hover:text-slate-900"
                    )}
                  >
                    {t}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => select(null)}
                className={cn(
                  "rounded-xl px-3 py-1.5 text-xs font-semibold border transition cursor-pointer",
                  !selectedPropertyId
                    ? "border-[var(--primary)] bg-[var(--accent)] text-[var(--accent-foreground)]"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                )}
              >
                {!selectedPropertyId ? "✓ All Selected" : "Select All"}
              </button>
            </div>
          </div>

          {/* Grouped Property List */}
          <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
            {properties.isPending && <Skeleton count={4} />}
            {properties.error && (
              <QueryError error={properties.error} retry={() => void properties.refetch()} />
            )}

            {!properties.isPending && !properties.error && rows.length === 0 && (
              <div className="rounded-2xl border border-dashed border-slate-200 p-8 text-center">
                <p className="text-sm font-semibold text-slate-800">
                  {search ? "No properties match your search" : "No properties added yet"}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Create your first property to start managing rooms, beds, and rent.
                </p>
              </div>
            )}

            {grouped.map(([groupName, items]) => (
              <div key={groupName} className="space-y-2">
                <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  {tab === "Area" ? (
                    <MapPin className="h-3.5 w-3.5" />
                  ) : tab === "Groups" ? (
                    <Layers className="h-3.5 w-3.5" />
                  ) : (
                    <Building2 className="h-3.5 w-3.5" />
                  )}
                  <span>{groupName}</span>
                  <span className="ml-auto font-semibold text-slate-400">
                    {items.length}
                  </span>
                </div>

                <div className="space-y-2">
                  {items.map((property) => {
                    const isSelected = selectedPropertyId === property.id;
                    return (
                      <button
                        key={property.id}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => select(property.id, property.name)}
                        className={cn(
                          "flex w-full items-center gap-3 rounded-2xl border p-3 text-left transition cursor-pointer",
                          isSelected
                            ? "border-[var(--primary)] bg-[var(--accent)]/45 ring-1 ring-[var(--primary)]/25"
                            : "border-slate-200 bg-white hover:border-[var(--workspace-selected)] hover:bg-[var(--secondary)]/40"
                        )}
                      >
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--accent)] text-[var(--accent-foreground)]">
                          <Building2 className="h-5 w-5" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="truncate text-sm font-bold text-slate-900">
                              {property.name}
                            </span>
                            {isSelected && (
                              <span className="rounded-full bg-[var(--primary)] px-2 py-0.5 text-[10px] font-bold text-white">
                                Current
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 truncate text-xs text-slate-500">
                            {property.type.replaceAll("_", " ")} · {property.roomCount ?? 0} Rooms ·{" "}
                            {property.totalBeds ?? 0} Beds · {property.activeTenants ?? 0} Tenants
                          </p>
                        </div>
                        {isSelected && (
                          <Check className="h-4 w-4 shrink-0 text-[var(--primary)]" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* Drawer Footer */}
          <div className="border-t border-slate-200 bg-slate-50/70 px-5 py-3.5 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                setPropertySelectorOpen(false);
                setAddPropertyOpen(true);
              }}
              className="workspace-button primary w-full"
            >
              <Plus className="h-4 w-4" /> New Property
            </button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
