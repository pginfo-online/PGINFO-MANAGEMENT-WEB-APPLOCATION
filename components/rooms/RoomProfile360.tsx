"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import * as Dialog from "@radix-ui/react-dialog";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  BedDouble,
  CheckCircle2,
  Edit3,
  Plus,
  ShieldAlert,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { availableBed } from "@/lib/room-availability";
import { api } from "@/lib/api/client";
import { useUiStore } from "@/lib/store";
import { cn, formatDate, formatDateTime, formatINR } from "@/lib/utils";
import { QueryError, Skeleton } from "../layout/WorkspaceUI";

interface Bed {
  id: string;
  bedNumber: string;
  isDisabledForRent?: boolean;
  status: string;
  rentAmount?: number;
  residents?: { id: string; firstName: string; lastName?: string; mobile?: string; status: string }[];
  bookings?: { id: string; guestName: string; expectedMoveIn?: string }[];
}

type Operation = "listing" | "rent" | "archive";
type Tab = "Room Detail" | "Tenants" | "Settings" | "SubUnits" | "Activity Log";

const TABS: Tab[] = ["Room Detail", "Tenants", "Settings", "SubUnits", "Activity Log"];

export default function RoomProfile360({ roomId }: { roomId: string }) {
  const router = useRouter();
  const client = useQueryClient();
  const edit = useUiStore((state) => state.setEditRoomOpen);
  const [tab, setTab] = useState<Tab>("Room Detail");
  const [addBedOpen, setAddBedOpen] = useState(false);
  const [newBedNumber, setNewBedNumber] = useState("");
  const [newBedRent, setNewBedRent] = useState("");

  const roomQuery = useQuery({
    queryKey: ["room", roomId],
    queryFn: () => api.rooms.get(roomId),
  });

  const activity = useQuery({
    queryKey: ["room", roomId, "activity"],
    queryFn: ({ signal }) => api.dashboard.activity("Room", roomId, signal),
    enabled: roomQuery.isSuccess && tab === "Activity Log",
  });

  const update = useMutation({
    mutationFn: (operation: Operation) =>
      ({
        listing: (id: string) => api.rooms.update(id, { isPublished: !roomQuery.data.isPublished }),
        rent: (id: string) =>
          api.rooms.update(id, { isDisabledForRent: !roomQuery.data.isDisabledForRent }),
        archive: api.rooms.delete,
      })[operation](roomId),
    onSuccess(_, operation) {
      for (const key of ["rooms", "inventoryStats", "dashboardMetrics"]) {
        void client.invalidateQueries({ queryKey: [key] });
      }
      if (operation === "archive") {
        void client.invalidateQueries({ queryKey: ["properties"] });
        toast.success("Room archived");
        router.replace("/property/rooms");
      } else {
        void client.invalidateQueries({ queryKey: ["room", roomId] });
        toast.success("Room updated");
      }
    },
    onError(error) {
      toast.error(error.message);
    },
  });

  const addBed = useMutation({
    mutationFn: () =>
      api.rooms.addBed(roomId, {
        bedNumber: newBedNumber.trim(),
        rentAmount: newBedRent ? Math.round(Number(newBedRent) * 100) : undefined,
      }),
    onSuccess() {
      void client.invalidateQueries({ queryKey: ["room", roomId] });
      void client.invalidateQueries({ queryKey: ["rooms"] });
      void client.invalidateQueries({ queryKey: ["inventoryStats"] });
      toast.success("Bed added");
      setNewBedNumber("");
      setNewBedRent("");
      setAddBedOpen(false);
    },
    onError(err: any) {
      toast.error(err.message || "Failed to add bed");
    },
  });

  if (roomQuery.isPending) return <Skeleton layout="cards" count={6} />;
  if (roomQuery.error) return <QueryError error={roomQuery.error} retry={() => void roomQuery.refetch()} />;

  const room = roomQuery.data;
  const beds: Bed[] = room.beds ?? [];
  const active = room.status !== "ARCHIVED";
  const vacantBeds = beds.filter((b) => availableBed(room, b));
  const occupiedBeds = beds.filter((b) => (b.residents?.length ?? 0) > 0);

  return (
    <div className="space-y-5 pb-16">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link className="workspace-button" href="/property/rooms">
            <ArrowLeft className="size-4" /> Rooms
          </Link>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
              Room {room.roomNumber}
            </h1>
            <p className="text-xs text-slate-500">
              {[room.property?.name, room.floor != null && `Floor ${room.floor}`, room.sharingType?.replaceAll("_", " ")]
                .filter(Boolean)
                .join(" · ")}
            </p>
          </div>
        </div>

        {active && (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setAddBedOpen(true)}
              className="workspace-button"
            >
              <Plus className="h-4 w-4" /> Add Bed
            </button>
            <button
              type="button"
              onClick={() => edit(true, room)}
              className="workspace-button primary"
            >
              <Edit3 className="h-4 w-4" /> Edit Room
            </button>
          </div>
        )}
      </div>

      {/* RentOK 5-Tab Bar */}
      <div className="flex items-center gap-1 overflow-x-auto no-scrollbar rounded-2xl border border-slate-200/90 bg-white p-1.5 shadow-2xs">
        {TABS.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setTab(item)}
            className={cn(
              "shrink-0 rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold transition cursor-pointer",
              tab === item
                ? "bg-[var(--primary)] text-white shadow-xs"
                : "text-slate-600 hover:bg-[var(--secondary)] hover:text-slate-900"
            )}
          >
            {item}
          </button>
        ))}
      </div>

      {tab === "Room Detail" && (
        <div className="grid items-start gap-5 lg:grid-cols-[340px_minmax(0,1fr)]">
          <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">Specifications</h2>
              <span className="workspace-tag">{room.status?.replaceAll("_", " ")}</span>
            </div>
            <dl className="space-y-2.5 text-sm">
              {[
                ["Rent / Bed", formatINR(room.rentAmount)],
                ["Total Beds", beds.length],
                ["Available Beds", vacantBeds.length],
                ["Floor", room.floor ?? "Ground"],
                ["Sharing Type", room.sharingType?.replaceAll("_", " ") ?? "—"],
                ["Gender Preference", room.gender ?? "UNISEX"],
                ["Lock-in Period", room.lockInPeriod ?? "No Lock-in"],
                ["Renting", room.isDisabledForRent ? "Paused" : "Enabled"],
                ["Listing", room.isPublished ? "Published" : "Unpublished"],
              ].map(([k, v]) => (
                <div key={String(k)} className="flex justify-between gap-2 border-b border-slate-100 pb-2 text-xs sm:text-sm">
                  <dt className="text-slate-500">{k}</dt>
                  <dd className="font-semibold text-slate-900">{v}</dd>
                </div>
              ))}
            </dl>
            {!!room.amenities?.length && (
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Facilities
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {room.amenities.map((a: string) => (
                    <span key={a} className="workspace-tag">{a}</span>
                  ))}
                </div>
              </div>
            )}
            {room.remarks && (
              <p className="rounded-xl bg-slate-50 p-3 text-xs text-slate-600">{room.remarks}</p>
            )}
          </section>

          <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">Bed Matrix ({beds.length})</h2>
              <span className="text-xs font-semibold text-emerald-700">
                {vacantBeds.length} Vacant
              </span>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {beds.map((bed) => {
                const resident = bed.residents?.[0];
                const booking = bed.bookings?.[0];
                const free = availableBed(room, bed);
                return (
                  <div
                    key={bed.id}
                    className={cn(
                      "rounded-2xl border p-4 space-y-2.5",
                      free
                        ? "border-emerald-200 bg-emerald-50/40"
                        : "border-slate-200 bg-slate-50/60"
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-900">
                        <BedDouble className="h-4 w-4 text-[var(--primary)]" />
                        {bed.bedNumber}
                      </span>
                      <span className="workspace-tag">
                        {bed.isDisabledForRent ? "Disabled" : bed.status}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600">
                      Rent: <strong>{formatINR(bed.rentAmount ?? room.rentAmount)}</strong>
                    </p>
                    {resident ? (
                      <Link
                        href={`/people/tenants/${resident.id}`}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--primary)] hover:underline"
                      >
                        <Users className="h-3.5 w-3.5" />
                        {[resident.firstName, resident.lastName].filter(Boolean).join(" ")} →
                      </Link>
                    ) : booking ? (
                      <p className="text-xs font-semibold text-amber-700">
                        Booked by {booking.guestName} ({formatDate(booking.expectedMoveIn)})
                      </p>
                    ) : free ? (
                      <Link
                        href={`/people/tenants/addTenant?propertyId=${room.propertyId}&roomId=${room.id}&bedId=${bed.id}`}
                        className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:underline"
                      >
                        <UserPlus className="h-3.5 w-3.5" /> Assign Tenant →
                      </Link>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {tab === "Tenants" && (
        <div className="grid gap-5 lg:grid-cols-2">
          <section className="rounded-2xl border border-slate-200/90 bg-white p-5 space-y-3">
            <h2 className="text-base font-bold text-slate-900">
              Current Tenants ({occupiedBeds.length})
            </h2>
            {occupiedBeds.length === 0 ? (
              <p className="text-sm text-slate-500">No tenants currently staying in this room.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {occupiedBeds.map((b) => {
                  const r = b.residents![0];
                  return (
                    <div key={b.id} className="flex items-center justify-between py-3">
                      <div>
                        <Link
                          href={`/people/tenants/${r.id}`}
                          className="text-sm font-bold text-slate-900 hover:text-[var(--primary)] hover:underline"
                        >
                          {[r.firstName, r.lastName].filter(Boolean).join(" ")}
                        </Link>
                        <p className="text-xs text-slate-500">
                          {b.bedNumber} · {r.status?.replaceAll("_", " ")}
                        </p>
                      </div>
                      <Link href={`/people/tenants/${r.id}`} className="workspace-button !min-h-8 text-xs">
                        Profile 360°
                      </Link>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-slate-200/90 bg-white p-5 space-y-3">
            <h2 className="text-base font-bold text-slate-900">
              Vacant Beds ({vacantBeds.length})
            </h2>
            {vacantBeds.length === 0 ? (
              <p className="text-sm text-slate-500">All beds in this room are currently occupied.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {vacantBeds.map((b) => (
                  <div key={b.id} className="flex items-center justify-between py-3">
                    <div>
                      <p className="text-sm font-bold text-slate-900">{b.bedNumber}</p>
                      <p className="text-xs text-slate-500">
                        {formatINR(b.rentAmount ?? room.rentAmount)} / month
                      </p>
                    </div>
                    <Link
                      href={`/people/tenants/addTenant?propertyId=${room.propertyId}&roomId=${room.id}&bedId=${b.id}`}
                      className="workspace-button primary !min-h-8 text-xs"
                    >
                      <UserPlus className="h-3.5 w-3.5" /> Add Tenant
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {tab === "Settings" && (
        <div className="rounded-2xl border border-slate-200/90 bg-white p-6 space-y-4 max-w-2xl">
          <h2 className="text-base font-bold text-slate-900">Room Controls & Visibility</h2>
          <div className="space-y-3">
            <div className="flex items-center justify-between rounded-2xl border border-slate-200 p-4">
              <div>
                <p className="text-sm font-bold text-slate-900">Rent Availability</p>
                <p className="text-xs text-slate-500">
                  Pause renting if this room is undergoing renovation or maintenance.
                </p>
              </div>
              <button
                type="button"
                disabled={update.isPending}
                onClick={() => update.mutate("rent")}
                className="workspace-button"
              >
                {room.isDisabledForRent ? "Enable for Rent" : "Disable for Rent"}
              </button>
            </div>

            <div className="flex items-center justify-between rounded-2xl border border-slate-200 p-4">
              <div>
                <p className="text-sm font-bold text-slate-900">Public Website Listing</p>
                <p className="text-xs text-slate-500">
                  Show or hide this room on your public property listings page.
                </p>
              </div>
              <button
                type="button"
                disabled={update.isPending}
                onClick={() => update.mutate("listing")}
                className="workspace-button"
              >
                {room.isPublished ? "Unpublish" : "Publish"}
              </button>
            </div>

            {active && (
              <div className="flex items-center justify-between rounded-2xl border border-rose-200 bg-rose-50/50 p-4">
                <div>
                  <p className="text-sm font-bold text-rose-900">Archive Room</p>
                  <p className="text-xs text-rose-700">
                    Move out active tenants and cancel bookings before archiving.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={update.isPending}
                  onClick={() => {
                    if (confirm(`Archive room ${room.roomNumber}?`)) update.mutate("archive");
                  }}
                  className="workspace-button text-rose-700 border-rose-300"
                >
                  <ShieldAlert className="h-4 w-4" /> Archive
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {tab === "SubUnits" && (
        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">Sub-Units / Beds</h2>
              <p className="text-xs text-slate-500">Per-bed pricing and status configuration</p>
            </div>
            <button type="button" onClick={() => setAddBedOpen(true)} className="workspace-button primary !min-h-8 text-xs">
              <Plus className="h-3.5 w-3.5" /> Add Bed
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-4">Bed</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Rent Override</th>
                  <th className="py-3 px-4">Occupant</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {beds.map((b) => (
                  <tr key={b.id}>
                    <td className="py-3 px-4 font-bold text-slate-900">{b.bedNumber}</td>
                    <td className="py-3 px-4"><span className="workspace-tag">{b.status}</span></td>
                    <td className="py-3 px-4 font-semibold tabular-nums">
                      {formatINR(b.rentAmount ?? room.rentAmount)}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600">
                      {b.residents?.[0]
                        ? [b.residents[0].firstName, b.residents[0].lastName].filter(Boolean).join(" ")
                        : "Vacant"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "Activity Log" && (
        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 space-y-3">
          <h2 className="text-base font-bold text-slate-900">Room Activity Log</h2>
          {activity.isPending && <Skeleton count={3} />}
          {activity.error && <QueryError error={activity.error} retry={() => void activity.refetch()} />}
          {activity.isSuccess && !(activity.data?.data ?? []).length && (
            <p className="text-sm text-slate-500">No activity recorded for this room yet.</p>
          )}
          <div className="divide-y divide-slate-100">
            {(activity.data?.data ?? []).map((item) => (
              <div key={item.id} className="flex items-center justify-between py-3 text-xs sm:text-sm">
                <span className="font-semibold text-slate-800 capitalize">
                  {item.action.replaceAll(/[._]/g, " ")}
                </span>
                <span className="text-xs text-slate-500">{formatDateTime(item.createdAt)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Add Bed Modal */}
      <Dialog.Root open={addBedOpen} onOpenChange={setAddBedOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="workspace-overlay" />
          <Dialog.Content className="workspace-dialog !max-w-md">
            <div className="flex items-center justify-between">
              <Dialog.Title className="text-lg font-bold">Add Bed to Room {room.roomNumber}</Dialog.Title>
              <Dialog.Close className="workspace-icon" aria-label="Close"><X className="h-4 w-4" /></Dialog.Close>
            </div>
            <form
              className="workspace-form mt-4 space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                if (!addBed.isPending) addBed.mutate();
              }}
            >
              <label>
                Bed Name / Number
                <input
                  required
                  placeholder="e.g. BedD"
                  value={newBedNumber}
                  onChange={(e) => setNewBedNumber(e.target.value)}
                />
              </label>
              <label>
                Monthly Rent Override (₹, optional)
                <input
                  type="number"
                  min={0}
                  step="1"
                  placeholder={`Default: ${room.rentAmount / 100}`}
                  value={newBedRent}
                  onChange={(e) => setNewBedRent(e.target.value)}
                />
              </label>
              <div className="flex justify-end gap-2">
                <Dialog.Close className="workspace-button">Cancel</Dialog.Close>
                <button type="submit" disabled={addBed.isPending} className="workspace-button primary">
                  <CheckCircle2 className="h-4 w-4" /> {addBed.isPending ? "Adding…" : "Add Bed"}
                </button>
              </div>
            </form>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
