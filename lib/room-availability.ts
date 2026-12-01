type RentalRoom = { status: string; isDisabledForRent?: boolean };
type RentalBed = { status: string; isDisabledForRent?: boolean };

export function acceptsTenants(room: RentalRoom) {
  return !room.isDisabledForRent && room.status !== "ARCHIVED" && room.status !== "UNDER_MAINTENANCE";
}

export function availableBed(room: RentalRoom, bed: RentalBed) {
  return acceptsTenants(room) && bed.status === "AVAILABLE" && !bed.isDisabledForRent;
}
