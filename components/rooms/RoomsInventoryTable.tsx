"use client";
import * as Menu from "@radix-ui/react-dropdown-menu";
import { useDebouncedValue } from "@/lib/use-debounced-value";
import { availableBed } from "@/lib/room-availability";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import {
  Bed,
  Plus,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  ExternalLink,
  Loader2,
  Sparkles,
  ClipboardList,
  Calendar,
  ChevronDown,
  ChevronUp,
  MoreVertical,
  UserPlus,
  Share2,
  Edit,
  Ban,
  EyeOff,
  Trash2,
  Info,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  ShieldAlert,
  ArrowUpDown,
} from "lucide-react";
import { usePropertyStore, useUiStore } from "@/lib/store";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api/client";
import { formatINR, cn } from "@/lib/utils";
import { compareFloors, compareNatural } from "@/lib/sorting";
import { toast } from "sonner";
import ChooseBedsModal from "@/components/drawers/ChooseBedsModal";
import RoomDrawer from "@/components/drawers/RoomDrawer";
import { PageHeading, QueryError, Skeleton } from "../layout/WorkspaceUI";
import { SmoothCollapse } from "../motion/MotionPrimitives";

export default function RoomsInventoryTable() {
  const queryClient = useQueryClient();
  const { selectedPropertyId } = usePropertyStore();
  const { setAddRoomOpen, setEditRoomOpen, setPropertySelectorOpen } = useUiStore();

  // Collapsible Overview Cards state
  const [isOverviewExpanded, setIsOverviewExpanded] = useState(true);

  // Filters
  const [search, setSearch] = useState("");
  const [floorFilter, setFloorFilter] = useState("ALL");
  const [vacancyFilter, setVacancyFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [sharingFilter, setSharingFilter] = useState("ALL");
  const [unitTypeFilter, setUnitTypeFilter] = useState("ALL");
  const [kpiFilter, setKpiFilter] = useState<string | null>(null);

  // Sorting
  const [sortField, setSortField] = useState<"roomNumber" | "occupancy" | "rentAmount">("roomNumber");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");

  // Drawers and Modals state
  const [selectedRoomForDrawer, setSelectedRoomForDrawer] = useState<any | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [selectedRoomForChooseBeds, setSelectedRoomForChooseBeds] = useState<any | null>(null);
  const [isChooseBedsOpen, setIsChooseBedsOpen] = useState(false);

  const propertyId = selectedPropertyId ?? "";

  const term = useDebouncedValue(search.trim());
  const occupancy = kpiFilter === "vacantRooms" ? "EMPTY" : kpiFilter === "semiVacantRooms" ? "PARTIAL" :
    kpiFilter === "occupiedRooms" ? "OCCUPIED" : ({VACANT: "EMPTY", SEMI_VACANT: "PARTIAL", OCCUPIED: "FULL"} as Record<string,string>)[vacancyFilter];
  const params = {
    inventory: "true", search: term, occupancy,
    renting: kpiFilter === "disabledForRent" ? "DISABLED" : statusFilter === "ALL" ? undefined : statusFilter,
    verified: kpiFilter === "unverifiedRooms" ? "false" : undefined,
    gender: kpiFilter === "maleRooms" ? "MALE" : kpiFilter === "femaleRooms" ? "FEMALE" : undefined,
    floor: floorFilter === "ALL" ? undefined : floorFilter,
    sharingType: sharingFilter === "ALL" ? undefined : sharingFilter,
    unitType: unitTypeFilter === "ALL" ? undefined : unitTypeFilter,
    order: sortField === "occupancy" ? "status" : sortField, direction: sortOrder,
  };
  const scope = JSON.stringify([propertyId, params]);
  const [cursor, setCursor] = useState({scope, page: 1});
  const page = cursor.scope === scope ? cursor.page : 1;
  const {data: rooms, isLoading: isRoomsLoading, error: roomsError, refetch} = useQuery({
    queryKey: ["rooms", propertyId, "inventory", params, page],
    queryFn: ({signal}) => api.rooms.page(propertyId, {...params, page, limit: 100}, signal), enabled: !!propertyId,
  });
  const floors = useQuery({queryKey: ["rooms", propertyId, "floors"], queryFn: ({signal}) => api.rooms.floors(propertyId, signal), enabled: !!propertyId});

  // Load 17-point Inventory Stats from backend
  const { data: statsData } = useQuery({
    queryKey: ["inventoryStats", propertyId],
    queryFn: async () => {
      if (!propertyId) return null;
      return api.rooms.inventoryStats(propertyId);
    },
    enabled: !!propertyId && isOverviewExpanded,
  });

  const roomList = rooms?.data;

  // Mutations for table actions
  const disableRentMutation = useMutation({
    mutationFn: (room: {id: string; isDisabledForRent: boolean}) => api.rooms.update(room.id, {isDisabledForRent: !room.isDisabledForRent}),
    onSuccess: (updated) => {
      void queryClient.invalidateQueries({queryKey: ["room", updated.id]});
      queryClient.invalidateQueries({ queryKey: ["rooms"] });
      queryClient.invalidateQueries({ queryKey: ["inventoryStats"] });
      toast.success(
        updated.isDisabledForRent
          ? `Room ${updated.roomNumber} disabled for rent`
          : `Room ${updated.roomNumber} enabled for rent`
      );
    },
    onError: (err: any) => toast.error(err.message || "Failed to update"),
  });

  const publishMutation = useMutation({
    mutationFn: (room: {id: string; isPublished: boolean}) => api.rooms.update(room.id, {isPublished: !room.isPublished}),
    onSuccess: (updated) => {
      void queryClient.invalidateQueries({queryKey: ["room", updated.id]});
      queryClient.invalidateQueries({ queryKey: ["rooms"] });
      toast.success(
        updated.isPublished
          ? `Room ${updated.roomNumber} published to listings`
          : `Room ${updated.roomNumber} unpublished from listings`
      );
    },
    onError: (err: any) => toast.error(err.message || "Failed to toggle publication"),
  });

  const deleteRoomMutation = useMutation({
    mutationFn: (rId: string) => api.rooms.delete(rId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["rooms"] });
      queryClient.invalidateQueries({ queryKey: ["inventoryStats"] });
      queryClient.invalidateQueries({queryKey: ["properties"]});
      toast.success("Room archived");
    },
    onError: (err: any) => toast.error(err.message || "Failed to delete room"),
  });

  // Keyboard shortcut for Cmd+F or Ctrl+F to focus search input
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "f") {
        e.preventDefault();
        const searchInput = document.getElementById("room-search-input");
        searchInput?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const distinctFloors = useMemo(
    () => [...(floors.data ?? [])].sort(compareFloors),
    [floors.data]
  );
  const filteredRooms = roomList ?? [];
  const computedStats = statsData ?? {};
  // Group rooms naturally by floor and sort rooms within each floor cleanly
  const groupedRooms = useMemo(() => {
    const floorMap = new Map<string, any[]>();

    filteredRooms.forEach((r: any) => {
      const f = r.floor || "Ground Floor";
      if (!floorMap.has(f)) {
        floorMap.set(f, []);
      }
      floorMap.get(f)!.push(r);
    });

    const dir = sortOrder === "desc" ? -1 : 1;
    return Array.from(floorMap.entries())
      .sort(([floorA], [floorB]) => compareFloors(floorA, floorB))
      .map(([floorName, roomsOnFloor]) => ({
        label: floorName,
        rooms: [...roomsOnFloor].sort((a: any, b: any) => {
          if (sortField === "rentAmount") {
            const rentCmp = ((a.rentAmount ?? 0) - (b.rentAmount ?? 0)) * dir;
            if (rentCmp !== 0) return rentCmp;
          } else if (sortField === "occupancy") {
            const occA = (a.beds ?? []).filter(
              (bed: any) => bed.status === "OCCUPIED" || bed.status === "RESERVED"
            ).length;
            const occB = (b.beds ?? []).filter(
              (bed: any) => bed.status === "OCCUPIED" || bed.status === "RESERVED"
            ).length;
            const occCmp = (occA - occB) * dir;
            if (occCmp !== 0) return occCmp;
          }
          const roomCmp = compareNatural(a.roomNumber, b.roomNumber) * dir;
          return roomCmp !== 0 ? roomCmp : String(a.id).localeCompare(String(b.id));
        }),
      }));
  }, [filteredRooms, sortField, sortOrder]);

  // Sort toggle handler
  const handleSort = (field: "roomNumber" | "occupancy" | "rentAmount") => {
    if (sortField === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortOrder("asc");
    }
  };

  const handleShareRoom = async (room: any) => {
    try {
    if (typeof window !== "undefined") {
      await navigator.clipboard.writeText(`${window.location.origin}/property/rooms/${room.id}`);
      toast.success(`Link for Room ${room.roomNumber} copied to clipboard!`);
    }
    } catch { toast.error("Could not copy room link"); }
  };

  // 17 Statistics Cards Definition matching user prompt & images
  const statCards = [
    {
      key: "totalRooms",
      value: computedStats.totalRooms,
      label: "Total Rooms",
      color: "text-blue-600",
    },
    {
      key: "totalBeds",
      value: computedStats.totalBeds,
      label: "Total Beds",
      color: "text-amber-500",
    },
    {
      key: "vacantRooms",
      value: computedStats.vacantRooms,
      label: "Vacant Rooms",
      color: "text-rose-500",
    },
    {
      key: "semiVacantRooms",
      value: computedStats.semiVacantRooms,
      label: "Semi Vacant Rooms",
      color: "text-amber-500",
    },
    {
      key: "vacantBeds",
      value: computedStats.vacantBeds,
      label: "Vacant Beds",
      color: "text-blue-600",
    },
    {
      key: "overbookedRooms",
      value: computedStats.overbookedRooms,
      label: "Overbooked Rooms",
      color: "text-rose-600",
    },
    {
      key: "overbookedBeds",
      value: computedStats.overbookedBeds,
      label: "Overbooked Beds",
      color: "text-rose-600",
    },
    {
      key: "occupiedRooms",
      value: computedStats.occupiedRooms,
      label: "Occupied Rooms",
      color: "text-emerald-600",
    },
    {
      key: "occupiedBeds",
      value: computedStats.occupiedBeds,
      label: "Occupied Beds",
      color: "text-emerald-600",
    },
    {
      key: "newBookings",
      value: computedStats.newBookings,
      label: "New Bookings",
      color: "text-indigo-600",
    },
    {
      key: "underNoticeTenants",
      value: computedStats.underNoticeTenants,
      label: "Under Notice Tenants",
      color: "text-amber-600",
    },
    {
      key: "unverifiedRooms",
      value: computedStats.unverifiedRooms,
      label: "Unverified Rooms",
      color: "text-slate-500",
    },
    {
      key: "maleRooms",
      value: computedStats.maleRooms,
      label: "Male Rooms",
      color: "text-blue-500",
    },
    {
      key: "femaleRooms",
      value: computedStats.femaleRooms,
      label: "Female Rooms",
      color: "text-pink-500",
    },
    {
      key: "underNoticeWithBooking",
      value: computedStats.underNoticeWithBooking,
      label: "Under Notice with Booking",
      color: "text-purple-600",
    },
    {
      key: "disabledForRent",
      value: computedStats.disabledForRent,
      label: "Disabled for Rent",
      color: "text-slate-400",
    },
    {
      key: "disabledForRentBeds",
      value: computedStats.disabledForRentBeds,
      label: "Disabled for Rent Beds",
      color: "text-slate-400",
    },
  ];

  if (!propertyId) return <PageHeading title="Room inventory" description="Choose a property to view and manage its room inventory." action={<button className="workspace-button primary" onClick={() => setPropertySelectorOpen(true)}>Choose property</button>} />;
  if (roomsError) return <QueryError error={roomsError} retry={() => void refetch()} />;

  return (
    <div className="space-y-5 pb-24 panel-enter">
      {/* 1. Header Bar matching ref-1 */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        {/* Title & Collapsible Rooms Overview toggle */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsOverviewExpanded(!isOverviewExpanded)}
            className="flex items-center gap-2 text-xl sm:text-2xl font-bold text-slate-900 tracking-tight hover:text-[var(--primary)] transition cursor-pointer select-none group"
          >
            <span>Rooms Overview</span>
            <div className="h-6 w-6 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500 group-hover:bg-[var(--accent)] group-hover:text-[var(--primary)] transition">
              {isOverviewExpanded ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </div>
          </button>
        </div>

        {/* Right Header: Search & Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
          {/* Search Room Input with ⌘F Badge */}
          <div className="relative flex-1 min-w-[180px] sm:w-72">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              id="room-search-input"
              type="text"
              placeholder="Search room..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl bg-white border border-slate-200 pl-9 pr-14 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-brand shadow-xs"
            />
            <div className="absolute right-2.5 top-2 flex items-center gap-1 text-[10px] font-semibold text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded-md pointer-events-none border border-slate-200">
              <span>⌘</span>
              <span>F</span>
            </div>
          </div>

          {/* Timeline Button */}
          <Link
            href="/property/bed-availability"
            className="workspace-button !min-h-9 text-xs"
          >
            <Calendar className="h-3.5 w-3.5 text-[var(--primary)]" />
            <span>Timeline</span>
          </Link>

          {/* Add Room Button */}
          <button
            onClick={() => setAddRoomOpen(true)}
            className="workspace-button primary !min-h-9 text-xs"
          >
            <Plus className="h-4 w-4" />
            <span>Add Room</span>
          </button>
        </div>
      </div>

      {/* 2. Collapsible Statistics Cards matching ref-1 & video frame 26 */}
      <SmoothCollapse open={isOverviewExpanded}>
        <div className="flex items-stretch gap-3 overflow-x-auto no-scrollbar py-1">
          {/* All Toggle Card */}
          <button
            onClick={() => setKpiFilter(null)}
            className={cn(
              "p-4 min-w-[120px] rounded-2xl border transition text-left cursor-pointer select-none shrink-0 flex flex-col justify-between",
              kpiFilter === null
                ? "bg-[var(--accent)]/60 border-[var(--primary)] ring-1 ring-[var(--primary)]/30"
                : "bg-white border-slate-200/80 hover:border-slate-300 shadow-xs"
            )}
          >
            <div className="flex items-center gap-2">
              <div
                className={cn(
                  "w-9 h-5 rounded-full p-0.5 transition flex items-center",
                  kpiFilter === null ? "bg-brand justify-end" : "bg-slate-300 justify-start"
                )}
              >
                <div className="h-4 w-4 rounded-full bg-white shadow-xs" />
              </div>
            </div>
            <div className="mt-3">
              <span className="font-bold text-sm text-slate-900 block">All</span>
              <span className="text-[11px] text-slate-400">All Metrics</span>
            </div>
          </button>

          {/* 17 Statistics Cards */}
          {statCards.map((card) => {
            const isSelected = kpiFilter === card.key;
            return (
              <button
                disabled={!["vacantRooms","semiVacantRooms","occupiedRooms","maleRooms","femaleRooms","disabledForRent","unverifiedRooms"].includes(card.key)}
                key={card.key}
                onClick={() => setKpiFilter(isSelected ? null : card.key)}
                className={cn(
                  "p-4 min-w-[140px] rounded-2xl border transition text-left cursor-pointer select-none shrink-0 flex flex-col justify-between",
                  isSelected
                    ? "bg-blue-50/80 border-brand ring-1 ring-brand"
                    : "bg-white border-slate-200/80 hover:border-slate-300 shadow-xs hover:shadow-sm"
                )}
              >
                <span className={cn("text-2xl font-bold tracking-tight block", card.color)}>
                  {card.value ?? "…"}
                </span>
                <span className="text-xs font-semibold text-slate-600 mt-2 block whitespace-nowrap">
                  {card.label}
                </span>
              </button>
            );
          })}
        </div>
      </SmoothCollapse>

      {/* 3. Results Count & Dropdown Filter Row matching ref-1 */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        {/* Left: Results Count */}
        <div className="text-base font-bold text-slate-900">
          {rooms?.meta.total ?? "…"} rooms
        </div>

        {/* Right: Dropdown Filters */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Type Tags Filter */}
          <div className="relative">
            <select
              value={unitTypeFilter}
              onChange={(e) => setUnitTypeFilter(e.target.value)}
              className="appearance-none pl-3.5 pr-8 py-2 rounded-2xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:border-slate-300 cursor-pointer shadow-2xs focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="ALL">Type Tags</option>
              <option value="Room">Standard Room</option>
              <option value="Flat | 1RK">Flat | 1RK</option>
              <option value="Flat | 1BHK">Flat | 1BHK</option>
              <option value="Studio Apartment">Studio Apartment</option>
            </select>
            <ChevronDown className="absolute right-2.5 top-2.5 h-3.5 w-3.5 text-slate-400 pointer-events-none" />
          </div>

          {/* Vacancy Type Filter */}
          <div className="relative">
            <select
              value={vacancyFilter}
              onChange={(e) => setVacancyFilter(e.target.value)}
              className="appearance-none pl-3.5 pr-8 py-2 rounded-2xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:border-slate-300 cursor-pointer shadow-2xs focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="ALL">Vacancy Type</option>
              <option value="VACANT">Vacant</option>
              <option value="SEMI_VACANT">Semi-Vacant</option>
              <option value="OCCUPIED">Fully Occupied</option>
            </select>
            <ChevronDown className="absolute right-2.5 top-2.5 h-3.5 w-3.5 text-slate-400 pointer-events-none" />
          </div>

          {/* Status Filter */}
          <div className="relative">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="appearance-none pl-3.5 pr-8 py-2 rounded-2xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:border-slate-300 cursor-pointer shadow-2xs focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="ALL">Status</option>
              <option value="ACTIVE">Active for Rent</option>
              <option value="DISABLED">Disabled for Rent</option>
              <option value="UNPUBLISHED">Unpublished</option>
            </select>
            <ChevronDown className="absolute right-2.5 top-2.5 h-3.5 w-3.5 text-slate-400 pointer-events-none" />
          </div>

          {/* Sharing Type Filter */}
          <div className="relative">
            <select
              value={sharingFilter}
              onChange={(e) => setSharingFilter(e.target.value)}
              className="appearance-none pl-3.5 pr-8 py-2 rounded-2xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:border-slate-300 cursor-pointer shadow-2xs focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="ALL">Sharing Type</option>
              <option value="SINGLE">Single</option>
              <option value="DOUBLE">2-Sharing</option>
              <option value="TRIPLE">3-Sharing</option>
              <option value="FOUR_SHARING">4-Sharing</option>
            </select>
            <ChevronDown className="absolute right-2.5 top-2.5 h-3.5 w-3.5 text-slate-400 pointer-events-none" />
          </div>

          {/* Filters Reset / Options Button */}
          <button
            onClick={() => {
              setSearch("");
              setFloorFilter("ALL");

              setVacancyFilter("ALL");
              setStatusFilter("ALL");
              setSharingFilter("ALL");
              setUnitTypeFilter("ALL");
              setKpiFilter(null);
              toast.info("All filters reset");
            }}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-2xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-2xs transition cursor-pointer"
          >
            <SlidersHorizontal className="h-3.5 w-3.5 text-slate-500" />
            <span>Reset filters</span>
          </button>
        </div>
      </div>

      {/* 4. Floor-Wise Filter Strip matching ref-1 */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
        {/* Room View Label */}
        <div className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-100 text-slate-600 text-xs font-semibold shrink-0">
          <span>Room View</span>
          <div className="flex items-center">
            <ChevronLeft className="h-3 w-3" />
            <ChevronRight className="h-3 w-3" />
          </div>
        </div>

        {/* All Floors Pill */}
        <button
          onClick={() => setFloorFilter("ALL")}
          className={cn(
            "px-4 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition cursor-pointer shrink-0 shadow-2xs",
            floorFilter === "ALL"
              ? "bg-brand text-on-brand shadow-sm shadow-blue-500/25"
              : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
          )}
        >
          All Floors
        </button>

        {/* Individual Floors Pills */}
        {distinctFloors.map((floorName) => {
          const isSelected = floorFilter === floorName;
          const shortName = floorName.replace(" Floor", "");
          return (
            <button
              key={floorName}
              onClick={() => setFloorFilter(floorName)}
              className={cn(
                "px-4 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition cursor-pointer shrink-0 shadow-2xs",
                isSelected
                  ? "bg-brand text-on-brand shadow-sm shadow-blue-500/25 font-bold"
                  : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
              )}
            >
              {shortName}
            </button>
          );
        })}
      </div>

      {/* 5. Rooms Table (Desktop) */}
      <div className="hidden lg:block rounded-2xl bg-white border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50 text-[11px] font-bold text-slate-500 uppercase tracking-wider select-none">
                <th
                  onClick={() => handleSort("roomNumber")}
                  className="py-3.5 px-6 cursor-pointer hover:text-slate-800 transition"
                >
                  <div className="flex items-center gap-1">
                    <span>ROOM</span>
                    <ArrowUpDown className="h-3 w-3 opacity-60" />
                  </div>
                </th>
                <th
                  onClick={() => handleSort("occupancy")}
                  className="py-3.5 px-6 cursor-pointer hover:text-slate-800 transition"
                >
                  <div className="flex items-center gap-1">
                    <span>OCCUPANCY STATUS</span>
                    <ArrowUpDown className="h-3 w-3 opacity-60" />
                  </div>
                </th>
                <th
                  onClick={() => handleSort("rentAmount")}
                  className="py-3.5 px-6 cursor-pointer hover:text-slate-800 transition"
                >
                  <div className="flex items-center gap-1">
                    <span>RENT/BED</span>
                    <ArrowUpDown className="h-3 w-3 opacity-60" />
                  </div>
                </th>
                <th className="py-3.5 px-6">REMARKS</th>
                <th className="py-3.5 px-6 text-right">ACTIONS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {isRoomsLoading ? (
                <tr>
                  <td colSpan={5} className="py-16 text-center text-slate-400">
                    <Skeleton count={4} />
                  </td>
                </tr>
              ) : groupedRooms.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-16 text-center text-slate-400">
                    <Bed className="h-8 w-8 mx-auto mb-2 text-slate-300" />
                    <p className="font-semibold text-slate-700 text-sm">No rooms found</p>
                    <p className="text-xs text-slate-400 mt-1">
                      Try clearing filters or click &apos;Add Room&apos; to create inventory.
                    </p>
                  </td>
                </tr>
              ) : (
                groupedRooms.map((group) => (
                  <React.Fragment key={group.label}>
                    {/* Floor / Section Label Row matching ref-1 */}
                    <tr className="bg-slate-50 border-y border-slate-100/80">
                      <td
                        colSpan={5}
                        className="py-2.5 px-6 text-xs font-bold text-brand tracking-wide"
                      >
                        {group.label}
                      </td>
                    </tr>

                    {/* Room Rows */}
                    {group.rooms.map((room: any) => {
                      const beds = room.beds || [];


                      const defaultRoomThumbnail =
                        room.images?.[0] ||
                        "https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=120&q=80";

                      return (
                        <tr
                          key={room.id}
                          onClick={() => {
                            setSelectedRoomForDrawer(room);
                            setIsDrawerOpen(true);
                          }}
                          className="hover:bg-slate-50/80 transition cursor-pointer group"
                        >
                          {/* 1. ROOM Column: Thumbnail, Number, Info Icon */}
                          <td className="py-4 px-6">
                            <div className="flex items-center gap-3">
                              <div className="h-10 w-10 shrink-0 rounded-xl overflow-hidden bg-slate-900 border border-slate-200/80 shadow-2xs group-hover:scale-105 transition">
                                <img
                                  loading="lazy" src={defaultRoomThumbnail}
                                  alt={room.roomNumber}
                                  className="h-full w-full object-cover"
                                />
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-sm text-slate-900 group-hover:text-[var(--primary)] transition">
                                  {room.roomNumber} {room.isDisabledForRent && <small className="workspace-tag">Rent disabled</small>}
                                </span>
                                <div
                                  title={`${room.floor || "Ground Floor"} · ${
                                    room.sharingType
                                  } · ${room.unitType || "Room"}`}
                                  className="text-slate-400 hover:text-slate-600 cursor-help"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  <Info className="h-3.5 w-3.5" />
                                </div>
                              </div>
                            </div>
                          </td>

                          {/* 2. OCCUPANCY STATUS Column: Bed Icons Matrix */}
                          <td className="py-4 px-6">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              {beds.length === 0 ? (
                                <span className="text-xs text-slate-400">No beds</span>
                              ) : (
                                beds.map((bed: any) => {
                                  const isOccupied =
                                    bed.status === "OCCUPIED" ||
                                    bed.status === "RESERVED" ||
                                    (bed.residents && bed.residents.length > 0);
                                  const resident = bed.residents?.[0];
                                  const isNotice = resident?.status === "NOTICE_PERIOD";
                                  const isPendingMoveIn =
                                    resident?.status === "PENDING_MOVE_IN" ||
                                    bed.status === "RESERVED";

                                  return (
                                    <div
                                      key={bed.id}
                                      title={`Bed: ${bed.bedNumber} (${
                                        isOccupied
                                          ? `Occupied${
                                              resident
                                                ? ` by ${resident.firstName}${
                                                    resident.lastName
                                                      ? ` ${resident.lastName}`
                                                      : ""
                                                  }${
                                                    isPendingMoveIn
                                                      ? " (Pending Move-In)"
                                                      : ""
                                                  }`
                                                : " (Reserved)"
                                            }`
                                          : "Vacant"
                                      })`}
                                      className={cn(
                                        "h-6 w-6 rounded-lg flex items-center justify-center transition shadow-2xs",
                                        isNotice
                                          ? "bg-amber-100 text-amber-700"
                                          : isOccupied
                                          ? "bg-rose-100 text-rose-600"
                                          : "bg-emerald-100 text-emerald-600"
                                      )}
                                    >
                                      <Bed className="h-3.5 w-3.5" />
                                    </div>
                                  );
                                })
                              )}
                            </div>
                          </td>

                          {/* 3. RENT/BED Column */}
                          <td className="py-4 px-6 font-bold text-sm text-slate-900">
                            {formatINR(room.rentAmount)}
                          </td>

                          {/* 4. REMARKS Column */}
                          <td className="py-4 px-6 text-xs text-slate-500">
                            {room.remarks ||
                              (room.amenities && room.amenities.length > 0
                                ? room.amenities.slice(0, 2).join(", ")
                                : "-")}
                          </td>

                          {/* 5. ACTIONS Column */}
                          <td
                            className="py-4 px-6 text-right"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <div className="flex items-center justify-end gap-2">
                              {/* 1. Add Tenants to Empty Beds Button (Primary Blue) */}
                              <button
                                onClick={() => {
                                  setSelectedRoomForChooseBeds(room);
                                  setIsChooseBedsOpen(true);
                                }}
                                disabled={!room.beds?.some((bed: any) => availableBed(room, bed))} title="Add Tenant to Empty Bed"
                                className="h-9 w-9 rounded-xl disabled:opacity-40 disabled:cursor-not-allowed bg-brand brand-hover text-on-brand flex items-center justify-center shadow-sm shadow-blue-500/25 transition cursor-pointer active:scale-95"
                              >
                                <UserPlus className="h-4 w-4" />
                              </button>

                              {/* 2. Share Button (White Outlined) */}
                              <button
                                onClick={() => handleShareRoom(room)}
                                title="Share Room"
                                className="h-9 w-9 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 flex items-center justify-center shadow-2xs transition cursor-pointer active:scale-95"
                              >
                                <Share2 className="h-4 w-4" />
                              </button>

                              <Menu.Root>
                                <Menu.Trigger asChild><button className="workspace-icon" aria-label={`Actions for room ${room.roomNumber}`}><MoreVertical className="size-4" /></button></Menu.Trigger>
                                <Menu.Portal><Menu.Content align="end" sideOffset={4} className="z-50 min-w-44 rounded-xl border bg-white p-1 text-sm shadow-lg [&_[role=menuitem]]:rounded-lg [&_[role=menuitem]]:px-3 [&_[role=menuitem]]:py-2 [&_[data-highlighted]]:bg-slate-100 [&_[data-disabled]]:opacity-50">
                                  <Menu.Item onSelect={() => setEditRoomOpen(true, room)}>Edit room</Menu.Item>
                                  <Menu.Item disabled={disableRentMutation.isPending} onSelect={() => disableRentMutation.mutate(room)}>
                                    {room.isDisabledForRent ? "Enable for rent" : "Disable for rent"}
                                  </Menu.Item>
                                  <Menu.Item disabled={publishMutation.isPending} onSelect={() => publishMutation.mutate(room)}>{room.isPublished ? "Unpublish" : "Publish"}</Menu.Item>
                                  <Menu.Item className="text-rose-700" disabled={deleteRoomMutation.isPending} onSelect={() => {
                                    if (confirm(`Archive room ${room.roomNumber}? Move active tenants and cancel confirmed bookings first.`)) deleteRoomMutation.mutate(room.id);
                                  }}>Archive room</Menu.Item>
                                </Menu.Content></Menu.Portal>
                              </Menu.Root>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </React.Fragment>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Floor-Grouped Room Cards */}
      <div className="grid gap-3 lg:hidden">
        {isRoomsLoading ? (
          <Skeleton layout="cards" count={4} />
        ) : groupedRooms.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            No rooms found.
          </div>
        ) : (
          groupedRooms.map((group) => (
            <div key={group.label} className="space-y-2.5">
              <h3 className="px-1 text-xs font-bold uppercase tracking-wider text-[var(--primary)]">
                {group.label}
              </h3>
              {group.rooms.map((room: any) => {
                const beds = room.beds || [];
                const vacantCount = beds.filter((bed: any) => availableBed(room, bed)).length;
                return (
                  <div
                    key={room.id}
                    onClick={() => {
                      setSelectedRoomForDrawer(room);
                      setIsDrawerOpen(true);
                    }}
                    className="rounded-2xl border border-slate-200/90 bg-white p-4 space-y-3 shadow-2xs cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold text-slate-900">
                          Room {room.roomNumber}{" "}
                          {room.isDisabledForRent && (
                            <span className="workspace-tag ml-1">Rent disabled</span>
                          )}
                        </p>
                        <p className="text-xs text-slate-500">
                          {room.sharingType?.replaceAll("_", " ")} · {vacantCount}/{beds.length} vacant
                        </p>
                      </div>
                      <strong className="text-sm font-bold text-slate-900 tabular-nums">
                        {formatINR(room.rentAmount)}
                      </strong>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {beds.map((bed: any) => {
                        const isOccupied =
                          bed.status === "OCCUPIED" ||
                          bed.status === "RESERVED" ||
                          (bed.residents && bed.residents.length > 0);
                        return (
                          <span
                            key={bed.id}
                            className={cn(
                              "inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold",
                              isOccupied
                                ? "bg-rose-50 text-rose-700"
                                : "bg-emerald-50 text-emerald-700"
                            )}
                          >
                            <Bed className="h-3 w-3" /> {bed.bedNumber}
                          </span>
                        );
                      })}
                    </div>

                    <div className="flex gap-2 pt-1" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        disabled={vacantCount === 0}
                        onClick={() => {
                          setSelectedRoomForChooseBeds(room);
                          setIsChooseBedsOpen(true);
                        }}
                        className="workspace-button primary flex-1 !min-h-8 text-xs disabled:opacity-45"
                      >
                        <UserPlus className="h-3.5 w-3.5" /> Add Tenant
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditRoomOpen(true, room)}
                        className="workspace-button !min-h-8 text-xs"
                      >
                        Edit
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ))
        )}
      </div>

      {(page > 1 || rooms?.meta.hasMore) && <nav className="flex justify-end gap-2" aria-label="Inventory pages">
        <button className="workspace-button" disabled={page === 1} onClick={() => setCursor({scope, page: page - 1})}>Previous</button>
        <button className="workspace-button" disabled={!rooms?.meta.hasMore} onClick={() => setCursor({scope, page: page + 1})}>Next</button>
      </nav>}
      {/* Choose Beds Modal Popup (ref-3) */}
      <ChooseBedsModal
        isOpen={isChooseBedsOpen}
        onClose={() => setIsChooseBedsOpen(false)}
        key={isChooseBedsOpen ? selectedRoomForChooseBeds?.id : "closed"}
        room={roomList?.find((item) => item.id === selectedRoomForChooseBeds?.id)}
        propertyId={propertyId}
      />

      {/* Right-Side Room Details Drawer (ref-2) */}
      <RoomDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        room={roomList?.find((item) => item.id === selectedRoomForDrawer?.id)}
        allRooms={filteredRooms}
        onSelectRoom={(r) => setSelectedRoomForDrawer(r)}
        onOpenChooseBeds={(r) => {
          setSelectedRoomForChooseBeds(r);
          setIsChooseBedsOpen(true);
        }}
        propertyId={propertyId}
      />
    </div>
  );
}
