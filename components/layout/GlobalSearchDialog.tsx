"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import * as Dialog from "@radix-ui/react-dialog";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowUpRight,
  BedDouble,
  Building2,
  CalendarClock,
  CreditCard,
  MessageSquareWarning,
  Receipt,
  Search,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import { api } from "@/lib/api/client";
import { usePropertyStore, useUiStore } from "@/lib/store";
import { useDebouncedValue } from "@/lib/use-debounced-value";
import { cn, formatDate, formatINR } from "@/lib/utils";
import { Skeleton } from "./WorkspaceUI";

const CATEGORIES = [
  "All",
  "Tenant",
  "Room",
  "Booking",
  "Dues",
  "Collection",
  "Complaint",
  "Lead",
  "Old Tenant",
  "Team",
  "Expense",
] as const;

type Category = (typeof CATEGORIES)[number];

interface SearchResultItem {
  id: string;
  category: Exclude<Category, "All">;
  title: string;
  subtitle: string;
  meta?: string;
  href?: string;
  onSelect?: () => void;
}

export default function GlobalSearchDialog() {
  const router = useRouter();
  const { isSearchOpen, setSearchOpen, setSelectedResidentForPayment } = useUiStore();
  const { selectedPropertyId, setSelectedPropertyId } = usePropertyStore();
  const [value, setValue] = useState("");
  const [category, setCategory] = useState<Category>("All");
  const [activeIndex, setActiveIndex] = useState(0);
  const search = useDebouncedValue(value.trim(), 220);
  const enabled = isSearchOpen && search.length >= 2;

  const shouldQuery = (cat: Exclude<Category, "All">) =>
    enabled && (category === "All" || category === cat);

  const tenants = useQuery({
    queryKey: ["search", "tenants", selectedPropertyId, search],
    queryFn: () =>
      api.residents.list({ propertyId: selectedPropertyId ?? undefined, search, limit: 6 }),
    enabled: shouldQuery("Tenant"),
  });

  const oldTenants = useQuery({
    queryKey: ["search", "oldTenants", selectedPropertyId, search],
    queryFn: () =>
      api.residents.list({
        propertyId: selectedPropertyId ?? undefined,
        status: "MOVED_OUT",
        search,
        limit: 5,
      }),
    enabled: shouldQuery("Old Tenant"),
  });

  const rooms = useQuery({
    queryKey: ["search", "rooms", selectedPropertyId, search],
    queryFn: ({ signal }) =>
      api.rooms.page(selectedPropertyId!, { search, limit: 6 }, signal),
    enabled: shouldQuery("Room") && !!selectedPropertyId,
  });

  const properties = useQuery({
    queryKey: ["search", "properties", search],
    queryFn: ({ signal }) => api.properties.selector({ search, limit: 6 }, signal),
    enabled: shouldQuery("Room") && !selectedPropertyId,
  });

  const bookings = useQuery({
    queryKey: ["search", "bookings", selectedPropertyId, search],
    queryFn: ({ signal }) =>
      api.bookings.list({ propertyId: selectedPropertyId ?? undefined, search, page: 1 }, signal),
    enabled: shouldQuery("Booking"),
  });

  const dues = useQuery({
    queryKey: ["search", "dues", selectedPropertyId, search],
    queryFn: ({ signal }) =>
      api.money.dues({ propertyId: selectedPropertyId ?? undefined, search, page: 1, limit: 6 }, signal),
    enabled: shouldQuery("Dues"),
  });

  const collections = useQuery({
    queryKey: ["search", "collections", selectedPropertyId, search],
    queryFn: ({ signal }) =>
      api.payments.list({ propertyId: selectedPropertyId ?? undefined, search, page: 1, limit: 6 }, signal),
    enabled: shouldQuery("Collection"),
  });

  const complaints = useQuery({
    queryKey: ["search", "complaints", selectedPropertyId, search],
    queryFn: () =>
      api.complaints.list({ propertyId: selectedPropertyId ?? undefined, search, limit: 6 }),
    enabled: shouldQuery("Complaint"),
  });

  const leads = useQuery({
    queryKey: ["search", "leads", selectedPropertyId, search],
    queryFn: ({ signal }) =>
      api.leads.list({ propertyId: selectedPropertyId ?? undefined, search, page: 1 }, signal),
    enabled: shouldQuery("Lead"),
  });

  const team = useQuery({
    queryKey: ["search", "team", selectedPropertyId, search],
    queryFn: () =>
      api.staff.list({ propertyId: selectedPropertyId ?? undefined, search, limit: 6 }),
    enabled: shouldQuery("Team"),
  });

  const expenses = useQuery({
    queryKey: ["search", "expenses", selectedPropertyId, search],
    queryFn: () =>
      api.expenses.list({ propertyId: selectedPropertyId ?? undefined, limit: 15 }),
    enabled: shouldQuery("Expense"),
  });

  const results = useMemo<SearchResultItem[]>(() => {
    const items: SearchResultItem[] = [];

    for (const t of tenants.data?.data ?? []) {
      items.push({
        id: `t-${t.id}`,
        category: "Tenant",
        title: [t.firstName, t.lastName].filter(Boolean).join(" "),
        subtitle: [t.property?.name, t.room?.roomNumber ? `Room ${t.room.roomNumber}` : null, t.mobile]
          .filter(Boolean)
          .join(" · "),
        meta: t.status?.replaceAll("_", " "),
        href: `/people/tenants/${t.id}`,
      });
    }

    for (const r of rooms.data?.data ?? []) {
      items.push({
        id: `r-${r.id}`,
        category: "Room",
        title: `Room ${r.roomNumber}`,
        subtitle: [r.floor ? `Floor ${r.floor}` : null, r.sharingType?.replaceAll("_", " ")]
          .filter(Boolean)
          .join(" · "),
        meta: r.rentAmount ? formatINR(r.rentAmount) : undefined,
        href: `/property/rooms/${r.id}`,
      });
    }

    if (!selectedPropertyId) {
      for (const p of properties.data?.data ?? []) {
        items.push({
          id: `p-${p.id}`,
          category: "Room",
          title: p.name,
          subtitle: [p.type.replaceAll("_", " "), p.city].filter(Boolean).join(" · "),
          meta: `${p.roomCount ?? 0} rooms`,
          onSelect: () => {
            setSelectedPropertyId(p.id, p.name);
            router.push("/property/rooms");
          },
        });
      }
    }

    for (const b of bookings.data?.data ?? []) {
      items.push({
        id: `b-${b.id}`,
        category: "Booking",
        title: b.guestName,
        subtitle: `${b.guestMobile} · Move-in ${formatDate(b.expectedMoveIn)}`,
        meta: formatINR(b.tokenAmount),
        href: "/people/bookings",
      });
    }

    for (const d of dues.data?.data ?? []) {
      items.push({
        id: `d-${d.id}`,
        category: "Dues",
        title: [d.resident.firstName, d.resident.lastName].filter(Boolean).join(" "),
        subtitle: `Due ${formatDate(d.dueDate)} · ${d.resident.room?.roomNumber ? `Room ${d.resident.room.roomNumber}` : d.resident.property?.name ?? ""}`,
        meta: formatINR(d.outstanding),
        onSelect: () => {
          setSelectedResidentForPayment({ ...d.resident, id: d.id });
        },
      });
    }

    for (const c of collections.data?.data ?? []) {
      items.push({
        id: `c-${c.id}`,
        category: "Collection",
        title: [c.resident?.firstName, c.resident?.lastName].filter(Boolean).join(" ") || "Payment",
        subtitle: `${formatDate(c.collectionDate)} · ${c.mode?.replaceAll("_", " ")}`,
        meta: formatINR(c.netAmountPaise ?? c.amount),
        href: "/money/collection",
      });
    }

    for (const cmp of complaints.data?.data ?? []) {
      items.push({
        id: `cmp-${cmp.id}`,
        category: "Complaint",
        title: cmp.description,
        subtitle: cmp.category?.name ?? "Maintenance",
        meta: cmp.status?.replaceAll("_", " "),
        href: "/property/complaints",
      });
    }

    for (const l of leads.data?.data ?? []) {
      items.push({
        id: `l-${l.id}`,
        category: "Lead",
        title: l.name,
        subtitle: l.mobile,
        meta: l.status?.replaceAll("_", " "),
        href: "/people/leads",
      });
    }

    for (const ot of oldTenants.data?.data ?? []) {
      items.push({
        id: `ot-${ot.id}`,
        category: "Old Tenant",
        title: [ot.firstName, ot.lastName].filter(Boolean).join(" "),
        subtitle: ot.mobile,
        meta: "Moved out",
        href: `/people/tenants/${ot.id}`,
      });
    }

    for (const s of team.data?.data ?? []) {
      items.push({
        id: `s-${s.id}`,
        category: "Team",
        title: [s.firstName, s.lastName].filter(Boolean).join(" "),
        subtitle: [s.designation?.name, s.mobile].filter(Boolean).join(" · "),
        meta: s.status,
        href: "/people/team",
      });
    }

    const qLower = search.toLowerCase();
    for (const ex of expenses.data?.data ?? []) {
      if (
        ex.description?.toLowerCase().includes(qLower) ||
        ex.category?.name?.toLowerCase().includes(qLower) ||
        ex.paidTo?.toLowerCase().includes(qLower)
      ) {
        items.push({
          id: `ex-${ex.id}`,
          category: "Expense",
          title: ex.description,
          subtitle: `${ex.category?.name ?? "Expense"} · ${formatDate(ex.expenseDate)}`,
          meta: formatINR(ex.amount),
          href: "/money/expense",
        });
      }
    }

    return items;
  }, [
    bookings.data,
    collections.data,
    complaints.data,
    dues.data,
    expenses.data,
    leads.data,
    oldTenants.data,
    properties.data,
    rooms.data,
    router,
    search,
    selectedPropertyId,
    setSelectedPropertyId,
    setSelectedResidentForPayment,
    team.data,
    tenants.data,
  ]);

  const pending =
    enabled &&
    (tenants.isFetching ||
      rooms.isFetching ||
      dues.isFetching ||
      collections.isFetching ||
      bookings.isFetching ||
      complaints.isFetching ||
      leads.isFetching);

  function activate(item: SearchResultItem) {
    setSearchOpen(false);
    if (item.onSelect) {
      item.onSelect();
    } else if (item.href) {
      router.push(item.href);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (!results.length) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % results.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + results.length) % results.length);
    } else if (e.key === "Enter" && results[activeIndex]) {
      e.preventDefault();
      activate(results[activeIndex]);
    }
  }

  const iconFor = (cat: SearchResultItem["category"]) => {
    switch (cat) {
      case "Room":
        return BedDouble;
      case "Booking":
        return CalendarClock;
      case "Dues":
        return Receipt;
      case "Collection":
        return CreditCard;
      case "Complaint":
        return MessageSquareWarning;
      case "Lead":
        return UserCheck;
      case "Expense":
        return Building2;
      default:
        return Users;
    }
  };

  return (
    <Dialog.Root open={isSearchOpen} onOpenChange={setSearchOpen}>
      <Dialog.Portal>
        <Dialog.Overlay className="workspace-overlay" />
        <Dialog.Content
          onKeyDown={handleKeyDown}
          className="workspace-dialog !max-w-2xl !p-0 overflow-hidden"
        >
          <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-3.5">
            <Search className="h-5 w-5 text-[var(--primary)] shrink-0" />
            <input
              autoFocus
              aria-label="Search workspace"
              value={value}
              onChange={(e) => {
                setValue(e.target.value);
                setActiveIndex(0);
              }}
              maxLength={100}
              placeholder="Search tenants, rooms, dues, collections, bookings, team..."
              className="flex-1 bg-transparent text-sm sm:text-base text-slate-900 outline-none placeholder:text-slate-400"
            />
            <Dialog.Title className="sr-only">Global Search</Dialog.Title>
            <Dialog.Description className="sr-only">
              Search across modules and filter by category.
            </Dialog.Description>
            <Dialog.Close
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 transition cursor-pointer"
              aria-label="Close search"
            >
              <X className="h-4 w-4" />
            </Dialog.Close>
          </div>

          {/* 11 Category Filter Pills matching RentOK */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar border-b border-slate-200 bg-slate-50/70 px-4 py-2.5">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setCategory(cat);
                  setActiveIndex(0);
                }}
                className={cn(
                  "shrink-0 rounded-full px-3 py-1 text-xs font-semibold transition cursor-pointer",
                  category === cat
                    ? "bg-[var(--primary)] text-white shadow-2xs"
                    : "bg-white border border-slate-200 text-slate-600 hover:bg-[var(--secondary)] hover:text-slate-900"
                )}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Search Results Body */}
          <div className="max-h-[55vh] overflow-y-auto p-4 space-y-2">
            {!enabled && (
              <div className="py-8 text-center text-xs text-slate-500">
                Type at least 2 characters to search across your properties. Use{" "}
                <kbd className="rounded border border-slate-200 px-1.5 py-0.5 font-semibold">
                  ↑ ↓
                </kbd>{" "}
                and{" "}
                <kbd className="rounded border border-slate-200 px-1.5 py-0.5 font-semibold">
                  Enter
                </kbd>{" "}
                to jump straight in.
              </div>
            )}

            {pending && <Skeleton count={3} />}

            {enabled && !pending && results.length === 0 && (
              <p className="py-8 text-center text-sm text-slate-500">
                No matches found in {category === "All" ? "your workspace" : category}.
              </p>
            )}

            {results.map((item, idx) => {
              const Icon = iconFor(item.category);
              const isHighlighted = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => activate(item)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-xl border p-3 text-left transition cursor-pointer",
                    isHighlighted
                      ? "border-[var(--primary)] bg-[var(--accent)]/40"
                      : "border-slate-200 bg-white hover:bg-slate-50"
                  )}
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--accent)] text-[var(--accent-foreground)]">
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="truncate text-sm font-semibold text-slate-900">
                        {item.title}
                      </span>
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                        {item.category}
                      </span>
                    </div>
                    <p className="truncate text-xs text-slate-500 mt-0.5">
                      {item.subtitle}
                    </p>
                  </div>
                  {item.meta && (
                    <span className="text-xs font-bold text-slate-800 tabular-nums shrink-0">
                      {item.meta}
                    </span>
                  )}
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-400" />
                </button>
              );
            })}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
