"use client";

import { useState } from "react";
import { useDebouncedValue } from "@/lib/use-debounced-value";
import { acceptsTenants, availableBed } from "@/lib/room-availability";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api/client";
import { QueryError, Skeleton } from "../layout/WorkspaceUI";

export interface Allocation {
  propertyId: string;
  roomId: string;
  bedId: string;
}

interface InventoryBed {
  id: string;
  bedNumber: string;
  status: string;
  isDisabledForRent?: boolean;
  rentAmount?: number | null;
  bookings?: {id: string}[];
}

export function useAllocationInventory({ propertyId, roomId }: Allocation, bookingId?: string) {
  const [propertySearch, setPropertySearch] = useState("");
  const [roomSearch, setRoomSearch] = useState("");
  const propertyTerm = useDebouncedValue(propertySearch.trim());
  const roomTerm = useDebouncedValue(roomSearch.trim());
  const properties = useQuery({
    queryKey: ["properties", "picker", propertyTerm, 1],
    queryFn: ({signal}) => api.properties.selector({search: propertyTerm, page: 1, limit: 20}, signal),
    staleTime: 60_000,
  });
  const property = useQuery({
    queryKey: ["properties", "detail", propertyId],
    queryFn: () => api.properties.get(propertyId),
    enabled: !!propertyId,
  });
  const rooms = useQuery({
    queryKey: ["rooms", propertyId, "allocation", roomTerm],
    queryFn: ({signal}) => api.rooms.page(propertyId, {search: roomTerm, limit: 30}, signal),
    enabled: !!propertyId,
  });
  const detail = useQuery({
    queryKey: ["room", roomId],
    queryFn: () => api.rooms.get(roomId),
    enabled: !!propertyId && !!roomId,
  });
  const selectedRoom = detail.data?.propertyId === propertyId && detail.data && acceptsTenants(detail.data) ? detail.data : undefined;
  const beds: InventoryBed[] = selectedRoom?.beds?.filter((bed: InventoryBed) => availableBed(selectedRoom, bed) || (bookingId && !bed.isDisabledForRent && bed.status === "RESERVED" && bed.bookings?.some(item => item.id === bookingId))) ?? [];
  return {properties, property, rooms, detail, selectedRoom, beds, propertySearch, setPropertySearch, roomSearch, setRoomSearch};

}

export default function AllocationFields({ value, change, inventory, requireRoom = false, excludeRoomId }: {
  value: Allocation;
  change: (value: Allocation) => void;
  inventory: ReturnType<typeof useAllocationInventory>;
  requireRoom?: boolean;
  excludeRoomId?: string;
}) {
  const { properties, property, rooms, detail, selectedRoom, beds } = inventory;
  const isLoading = properties.isPending || (!!value.propertyId && rooms.isPending) || (!!value.roomId && detail.isPending);
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-3">
        <label>Find property<input type="search" placeholder="Search by property name" value={inventory.propertySearch} onChange={e => inventory.setPropertySearch(e.target.value)} /></label>
        <label>Find room<input type="search" disabled={!value.propertyId} placeholder="Search by room number" value={inventory.roomSearch} onChange={e => inventory.setRoomSearch(e.target.value)} /></label>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <label>Property<select required value={value.propertyId} onChange={(event) => {inventory.setRoomSearch(""); change({ propertyId: event.target.value, roomId: "", bedId: "" });}}>
          <option value="">Choose property</option>
          {property.data && !properties.data?.data.some((item) => item.id === property.data.id) && <option value={value.propertyId}>{property.data.name}</option>}
          {properties.data?.data.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select></label>
        <label>Room<select required={requireRoom} disabled={!value.propertyId} value={value.roomId} onChange={(event) => change({ ...value, roomId: event.target.value, bedId: "" })}>
          <option value="">{requireRoom ? "Choose room" : "Unassigned"}</option>
          {selectedRoom && !rooms.data?.data.some((room) => room.id === selectedRoom.id) && <option value={selectedRoom.id}>Room {selectedRoom.roomNumber}</option>}
          {rooms.data?.data.filter((room) => acceptsTenants(room) && room.id !== excludeRoomId).map((room) => <option key={room.id} value={room.id}>Room {room.roomNumber}</option>)}
        </select></label>
        <label>Bed<select disabled={!selectedRoom || detail.isPending} value={value.bedId} onChange={(event) => change({ ...value, bedId: event.target.value })}>
          <option value="">Unassigned</option>
          {beds.map((bed) => <option key={bed.id} value={bed.id}>{bed.bedNumber}</option>)}
        </select></label>
      </div>
      {isLoading && <Skeleton count={1} />}
      {[properties, property, rooms, detail].filter((query) => query.error).map((query, index) => <QueryError key={index} error={query.error!} retry={() => void query.refetch()} />)}
      {value.roomId && detail.isSuccess && !selectedRoom && <p role="alert" className="text-sm text-rose-700">Choose a room that is available for rent.</p>}
      {value.bedId && detail.isSuccess && !beds.some((bed) => bed.id === value.bedId) && <p role="alert" className="text-sm text-rose-700">This bed is no longer available. Choose another bed or leave it unassigned.</p>}
    </>
  );
}
