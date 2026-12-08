"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  ArrowLeft,
  BedDouble,
  CalendarDays,
  ChevronDown,
  Edit3,
  Plus,
  QrCode,
  Trash2,
  Zap,
} from "lucide-react";
import { api } from "@/lib/api/client";
import { usePropertyStore } from "@/lib/store";
import { compareFloors, compareNatural } from "@/lib/sorting";
import { acceptsTenants, availableBed } from "@/lib/room-availability";
import { cn, formatDate, formatINR } from "@/lib/utils";
import {
  addCalendarMonths,
  maxPaise,
  openingRentDueDate,
  toPaise,
} from "@/lib/tenant-onboarding";
import { FadeSection, SmoothCollapse } from "../motion/MotionPrimitives";
import {
  AddTenantQrDrawer,
  BookedByDrawer,
  EditDueDrawer,
  INITIAL_OTHER_DETAILS,
  OtherDetailsDrawer,
  OtherDuesDrawer,
  ReferredByDrawer,
  type EditableDueRow,
  type OtherDetailsValues,
} from "./AddTenantDrawers";

const TENANT_TYPE_OPTIONS = [
  { value: "STUDENT", label: "Student" },
  { value: "PROFESSIONAL", label: "Working Professional" },
  { value: "BACHELOR", label: "Bachelor" },
  { value: "FAMILY", label: "Family" },
  { value: "COUPLE", label: "Couple" },
  { value: "OTHER", label: "Company" },
  { value: "STAFF", label: "Property Staff" },
  { value: "OTHER_REL", label: "Relatives & Friends" },
  { value: "OTHER_GEN", label: "Other" },
] as const;

const LOCK_IN_OPTIONS = [
  { value: 0, label: "No Lock-in Period" },
  { value: 1, label: "1 Month" },
  { value: 3, label: "3 Months" },
  { value: 6, label: "6 Months" },
  { value: 11, label: "11 Months" },
  { value: 12, label: "12 Months" },
];

const NOTICE_OPTIONS = [
  { value: 0, label: "No Notice Period" },
  { value: 15, label: "15 Days" },
  { value: 30, label: "30 Days" },
  { value: 60, label: "60 Days" },
];

const AGREEMENT_OPTIONS = [
  { value: 1, label: "1 Month" },
  { value: 2, label: "2 Months" },
  { value: 3, label: "3 Months" },
  { value: 6, label: "6 Months" },
  { value: 11, label: "11 Months" },
  { value: 24, label: "2 Years" },
];

const FREQUENCY_OPTIONS: { value: number; label: string; hint: string }[] = [
  { value: 0, label: "Manually", hint: "Auto rent addition off" },
  { value: 1, label: "Monthly", hint: "Rent added every month" },
  { value: 3, label: "Quarterly", hint: "Rent added every 3 months" },
  { value: 6, label: "Half Yearly", hint: "Rent added every 6 months" },
  { value: 10, label: "10 Months", hint: "Rent added every 10 months" },
  { value: 11, label: "11 Months", hint: "Rent added every 11 months" },
  { value: 12, label: "Yearly", hint: "Rent added every 12 months" },
];

function ordinalDay(day: number): string {
  if (day >= 11 && day <= 13) return `${day}th`;
  switch (day % 10) {
    case 1:
      return `${day}st`;
    case 2:
      return `${day}nd`;
    case 3:
      return `${day}rd`;
    default:
      return `${day}th`;
  }
}

export default function AddTenantWizard() {
  const router = useRouter();
  const params = useSearchParams();
  const client = useQueryClient();
  const selectedProperty = usePropertyStore((state) => state.selectedPropertyId);
  const bookingId = params.get("bookingId") ?? undefined;

  const todayIst = useMemo(
    () =>
      new Intl.DateTimeFormat("sv-SE", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      }).format(new Date()),
    []
  );

  // Section 1: Tenant Details
  const [fullName, setFullName] = useState((params.get("name") ?? "").trim());
  const [mobile, setMobile] = useState(
    (params.get("mobile") ?? "").replace(/\D/g, "").slice(0, 10)
  );
  const [whatsappReminder, setWhatsappReminder] = useState(true);
  const [tenantTypeChoice, setTenantTypeChoice] = useState<string>("PROFESSIONAL");

  const [propertyId, setPropertyId] = useState(
    params.get("propertyId") ?? selectedProperty ?? ""
  );
  const [roomId, setRoomId] = useState(params.get("roomId") ?? "");
  const [bedId, setBedId] = useState(params.get("bedId") ?? "");
  const [roomPickerOpen, setRoomPickerOpen] = useState(false);

  const [otherDetails, setOtherDetails] = useState<OtherDetailsValues>(
    INITIAL_OTHER_DETAILS
  );
  const [otherDetailsOpen, setOtherDetailsOpen] = useState(false);

  const [isTempBed, setIsTempBed] = useState(false);
  const [tempNextRoomId, setTempNextRoomId] = useState("");
  const [tempScheduleDate, setTempScheduleDate] = useState("");

  const [bookedByNames, setBookedByNames] = useState<string[]>([]);
  const [bookedByOpen, setBookedByOpen] = useState(false);
  const [referredBy, setReferredBy] = useState("");
  const [referredByOpen, setReferredByOpen] = useState(false);

  // Section 2: Stay Details
  const [stayType, setStayType] = useState<"LONG_TERM" | "SHORT_TERM">("LONG_TERM");
  const [moveInDate, setMoveInDate] = useState(todayIst);
  const [moveOutDate, setMoveOutDate] = useState("");
  const [checkInTime, setCheckInTime] = useState("12:00");
  const [checkOutTime, setCheckOutTime] = useState("11:00");
  const [lockInMonths, setLockInMonths] = useState(0);
  const [noticeDays, setNoticeDays] = useState(30);
  const [agreementMonths, setAgreementMonths] = useState(11);

  const [rentOverride, setRentOverride] = useState<string | null>(null);
  const [frequency, setFrequency] = useState<number>(1);
  const [dueDayOverride, setDueDayOverride] = useState<number | null>(null);
  const [rentDayPopoverOpen, setRentDayPopoverOpen] = useState(false);
  const [deposit, setDeposit] = useState("0");
  const [meterId, setMeterId] = useState("");

  // Section 3: Payment Details
  const [includeRent, setIncludeRent] = useState(true);
  const [openingRentCollected, setOpeningRentCollected] = useState("0");
  const [openingRentMode, setOpeningRentMode] = useState("UPI");
  const [openingDepositCollected, setOpeningDepositCollected] = useState("0");
  const [openingDepositMode, setOpeningDepositMode] = useState("UPI");
  const [includeDepositRow, setIncludeDepositRow] = useState(true);
  const [extraEntries, setExtraEntries] = useState<EditableDueRow[]>([]);
  const [otherDuesOpen, setOtherDuesOpen] = useState(false);
  const [editingDue, setEditingDue] = useState<EditableDueRow | null>(null);

  // QR Drawer + Feedback
  const [qrOpen, setQrOpen] = useState(false);
  const [error, setError] = useState("");
  const onboardingKey = useRef<string | undefined>(undefined);

  // Queries
  const propertiesQuery = useQuery({
    queryKey: ["properties", "add-tenant"],
    queryFn: ({ signal }) => api.properties.selector({ limit: 50 }, signal),
    staleTime: 60_000,
  });

  const propertyDetailQuery = useQuery({
    queryKey: ["properties", "detail", propertyId],
    queryFn: () => api.properties.get(propertyId),
    enabled: Boolean(propertyId),
  });

  const roomsQuery = useQuery({
    queryKey: ["rooms", propertyId, "add-tenant-list"],
    queryFn: ({ signal }) =>
      api.rooms.page(propertyId, { page: 1, limit: 100 }, signal),
    enabled: Boolean(propertyId),
  });

  const roomDetailQuery = useQuery({
    queryKey: ["room", roomId],
    queryFn: () => api.rooms.get(roomId),
    enabled: Boolean(propertyId && roomId),
  });

  const metersQuery = useQuery({
    queryKey: ["meters", propertyId],
    queryFn: () => api.meters.list(propertyId),
    enabled: Boolean(propertyId),
  });

  const sortedRooms = useMemo(() => {
    const raw = roomsQuery.data?.data ?? [];
    return [...raw]
      .filter((r) => acceptsTenants(r))
      .sort((a, b) => {
        const f = compareFloors(a.floor, b.floor);
        return f !== 0 ? f : compareNatural(a.roomNumber, b.roomNumber);
      });
  }, [roomsQuery.data?.data]);

  const selectedRoomObj =
    sortedRooms.find((r) => r.id === roomId) ??
    (roomDetailQuery.data?.propertyId === propertyId &&
    acceptsTenants(roomDetailQuery.data)
      ? roomDetailQuery.data
      : undefined);

  const selectedBeds = useMemo(() => {
    const rawBeds = roomDetailQuery.data?.beds ?? selectedRoomObj?.beds ?? [];
    return [...rawBeds]
      .filter(
        (b: any) =>
          (selectedRoomObj && availableBed(selectedRoomObj, b)) ||
          (bookingId &&
            !b.isDisabledForRent &&
            b.status === "RESERVED" &&
            b.bookings?.some((bk: any) => bk.id === bookingId))
      )
      .sort((a: any, b: any) => compareNatural(a.bedNumber, b.bedNumber));
  }, [roomDetailQuery.data, selectedRoomObj, bookingId]);

  const selectedBedObj = selectedBeds.find((b: any) => b.id === bedId);

  const suggestedRentPaise =
    selectedBedObj?.rentAmount ?? selectedRoomObj?.rentAmount ?? null;
  const rentInput =
    rentOverride ??
    (suggestedRentPaise != null ? String(suggestedRentPaise / 100) : "");
  const effectiveDueDay = Math.min(
    28,
    Math.max(1, dueDayOverride ?? propertyDetailQuery.data?.rentDueDay ?? 1)
  );
  const effectiveFreq = frequency > 0 ? frequency : 1;
  const rentPaise = toPaise(rentInput);
  const depositPaise = toPaise(deposit);
  const openingRentPaise = (Number.isFinite(rentPaise) ? rentPaise : 0) * effectiveFreq;
  const openingDueDate = openingRentDueDate(moveInDate, effectiveDueDay);

  const shouldCreateRent = frequency > 0 && includeRent && openingRentPaise > 0;
  const shouldCreateDeposit =
    includeDepositRow && Number.isFinite(depositPaise) && depositPaise > 0;

  // Derived Payment Summary rows
  const displayRows: (EditableDueRow & { kind: "RENT_SYSTEM" | "DEPOSIT_SYSTEM" | "CUSTOM" })[] = useMemo(() => {
    const list: (EditableDueRow & { kind: "RENT_SYSTEM" | "DEPOSIT_SYSTEM" | "CUSTOM" })[] = [];

    if (shouldCreateRent) {
      const monthLabel = new Intl.DateTimeFormat("en-IN", {
        month: "short",
        timeZone: "Asia/Kolkata",
      }).format(new Date(moveInDate));
      list.push({
        id: "__system_rent__",
        kind: "RENT_SYSTEM",
        label: `${monthLabel} Rent`,
        type: "RENT",
        amount: String(openingRentPaise / 100),
        collected: openingRentCollected,
        date: openingDueDate || moveInDate,
        end: addCalendarMonths(moveInDate, effectiveFreq),
        mode: openingRentMode,
        description: `Opening Rent (${effectiveFreq === 1 ? "Monthly" : `${effectiveFreq} Months`})`,
      });
    }

    if (shouldCreateDeposit) {
      list.push({
        id: "__system_deposit__",
        kind: "DEPOSIT_SYSTEM",
        label: "Security Deposit",
        type: "SECURITY_DEPOSIT",
        amount: String(depositPaise / 100),
        collected: openingDepositCollected,
        date: moveInDate,
        end: "",
        mode: openingDepositMode,
        description: "Regular Security Deposit",
      });
    }

    for (const row of extraEntries) {
      list.push({ ...row, kind: "CUSTOM" });
    }

    return list;
  }, [
    shouldCreateRent,
    shouldCreateDeposit,
    openingRentPaise,
    openingRentCollected,
    openingRentMode,
    openingDueDate,
    moveInDate,
    effectiveFreq,
    depositPaise,
    openingDepositCollected,
    openingDepositMode,
    extraEntries,
  ]);

  const totalDueSummary =
    (shouldCreateRent ? openingRentPaise : 0) +
    (shouldCreateDeposit ? depositPaise : 0) +
    extraEntries.reduce((s, r) => s + (toPaise(r.amount) || 0), 0);

  const totalCollectedSummary =
    (shouldCreateRent ? toPaise(openingRentCollected) || 0 : 0) +
    (shouldCreateDeposit ? toPaise(openingDepositCollected) || 0 : 0) +
    extraEntries.reduce((s, r) => s + (toPaise(r.collected) || 0), 0);

  const otherDetailsFilledCount = Object.values(otherDetails).filter(
    (v) => v.trim().length > 0
  ).length;

  const createMutation = useMutation({
    mutationFn: api.residents.create,
    onSuccess(resident) {
      for (const key of [
        "bookings",
        "resident",
        "residents",
        "room",
        "rooms",
        "inventoryStats",
        "dashboardMetrics",
        "money",
        "billing",
        "payments",
      ]) {
        void client.invalidateQueries({ queryKey: [key] });
      }
      toast.success("Tenant added successfully");
      router.replace(`/people/tenants/${resident.id}`);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (createMutation.isPending || createMutation.isSuccess) return;
    setError("");

    const trimmedName = fullName.trim();
    if (!trimmedName) {
      setError("Please enter the tenant's name.");
      return;
    }
    const [firstName, ...lastParts] = trimmedName.split(/\s+/);
    const lastName = lastParts.join(" ");

    const cleanMobile = mobile.replace(/\D/g, "").slice(-10);
    if (!/^[6-9]\d{9}$/.test(cleanMobile)) {
      setError("Please enter a valid 10-digit Indian mobile number starting with 6-9.");
      return;
    }

    if (!propertyId) {
      setError("Please select a property.");
      return;
    }
    if (roomId && !selectedRoomObj) {
      setError("Selected room is unavailable for allocation.");
      return;
    }
    if (bedId && selectedBeds.length > 0 && !selectedBeds.some((b: any) => b.id === bedId)) {
      setError("Selected bed is no longer vacant.");
      return;
    }

    if (!(rentPaise > 0) || openingRentPaise > maxPaise || !Number.isFinite(depositPaise)) {
      setError("Enter a valid positive Fixed Rent and Security Deposit.");
      return;
    }
    if (!openingDueDate || (moveOutDate && moveOutDate < moveInDate)) {
      setError("Move-out date cannot be before move-in date.");
      return;
    }

    for (const row of extraEntries) {
      const amt = toPaise(row.amount);
      const col = toPaise(row.collected || "0");
      if (!(amt > 0 || col > 0) || !row.date) {
        setError(`Enter a valid amount for ${row.label}.`);
        return;
      }
      if (amt > 0 && col > amt) {
        setError(`Collection cannot exceed due amount for ${row.label}.`);
        return;
      }
    }

    const mappedTenantType =
      tenantTypeChoice === "OTHER_REL" || tenantTypeChoice === "OTHER_GEN"
        ? "OTHER"
        : (tenantTypeChoice as "STUDENT" | "PROFESSIONAL" | "BACHELOR" | "FAMILY" | "COUPLE" | "STAFF" | "OTHER");
    const mappedProfession =
      mappedTenantType === "STUDENT"
        ? "STUDENT"
        : mappedTenantType === "PROFESSIONAL"
          ? "WORKING_PROFESSIONAL"
          : "OTHER";

    const metadataNotes = [
      otherDetails.remarks,
      isTempBed
        ? `Temp Bed${tempNextRoomId ? ` (Moving to next room)` : ""}${tempScheduleDate ? ` on ${tempScheduleDate}` : ""}`
        : "",
      bookedByNames.length ? `Booked By: ${bookedByNames.join(", ")}` : "",
      referredBy ? `Referred By: ${referredBy}` : "",
      stayType === "SHORT_TERM" ? `Check-in ${checkInTime}, Check-out ${checkOutTime}` : "",
      meterId ? `Assigned Meter: ${meterId}` : "",
      otherDetails.gender ? `Gender: ${otherDetails.gender}` : "",
      otherDetails.foodPreference ? `Food: ${otherDetails.foodPreference}` : "",
      otherDetails.bloodGroup ? `Blood Group: ${otherDetails.bloodGroup}` : "",
      otherDetails.guardianName
        ? `Guardian: ${otherDetails.guardianName} (${otherDetails.guardianPhone || "N/A"})`
        : "",
    ]
      .filter(Boolean)
      .join(" | ");

    // Build opening balances including optional immediate collection on rent/deposit + custom rows
    const openingBalancesPayload: {
      type: string;
      amount: number;
      collectedAmount: number;
      dueDate: string;
      dueEndDate?: string;
      collectionDate?: string;
      collectionMode?: string;
      description?: string;
    }[] = [];

    if (shouldCreateRent && toPaise(openingRentCollected) > 0) {
      openingBalancesPayload.push({
        type: "RENT",
        amount: 0,
        collectedAmount: toPaise(openingRentCollected),
        dueDate: moveInDate,
        collectionDate: moveInDate,
        collectionMode: openingRentMode,
        description: "Initial rent collected during onboarding",
      });
    }

    if (shouldCreateDeposit && toPaise(openingDepositCollected) > 0) {
      openingBalancesPayload.push({
        type: "SECURITY_DEPOSIT",
        amount: 0,
        collectedAmount: toPaise(openingDepositCollected),
        dueDate: moveInDate,
        collectionDate: moveInDate,
        collectionMode: openingDepositMode,
        description: "Security deposit collected during onboarding",
      });
    }

    for (const row of extraEntries) {
      openingBalancesPayload.push({
        type: row.type,
        amount: toPaise(row.amount) || 0,
        collectedAmount: toPaise(row.collected || "0") || 0,
        dueDate: row.date,
        dueEndDate: row.end || undefined,
        collectionDate: toPaise(row.collected || "0") > 0 ? row.date : undefined,
        collectionMode: row.mode || "UPI",
        description: row.description.trim() || row.label,
      });
    }

    onboardingKey.current ??= crypto.randomUUID();
    createMutation.mutate({
      bookingId,
      onboardingKey: onboardingKey.current,
      propertyId,
      roomId: roomId || undefined,
      bedId: bedId || undefined,
      firstName,
      lastName,
      mobile: cleanMobile,
      email: otherDetails.email.trim() || undefined,
      alternatePhone: otherDetails.alternatePhone.trim() || undefined,
      permanentAddress:
        otherDetails.permanentAddress.trim() ||
        otherDetails.currentAddress.trim() ||
        undefined,
      parentName: otherDetails.fatherName.trim() || otherDetails.motherName.trim() || undefined,
      parentPhone: otherDetails.fatherPhone.trim() || otherDetails.motherPhone.trim() || undefined,
      sendWhatsappReminder: whatsappReminder,
      stayType,
      tenantType: mappedTenantType,
      profession: mappedProfession,
      joiningDate: moveInDate,
      moveInDate,
      expectedVacatingDate: moveOutDate || undefined,
      lockInEndDate:
        stayType === "LONG_TERM" && lockInMonths > 0
          ? addCalendarMonths(moveInDate, lockInMonths)
          : undefined,
      noticePeriodDays: stayType === "LONG_TERM" ? noticeDays : 0,
      agreementPeriodMonths: stayType === "LONG_TERM" ? agreementMonths : 1,
      monthlyRent: rentPaise,
      securityDeposit: Number.isFinite(depositPaise) ? depositPaise : 0,
      rentDueDay: effectiveDueDay,
      rentalFrequencyMonths: ([1, 3, 6, 10, 11, 12].includes(frequency) ? frequency : 1) as 1 | 3 | 6 | 10 | 11 | 12,
      initialRent: shouldCreateRent ? "CREATE" : "SKIP",
      notes: metadataNotes || undefined,
      openingBalances: openingBalancesPayload,
    });
  };

  return (
    <div className="mx-auto max-w-[900px] pb-24">
      {/* Top Page Header matching RentOK Add Tenant */}
      <div className="flex flex-wrap items-start justify-between gap-4 mb-5">
        <div>
          <div className="flex items-center gap-2">
            <Link
              href="/people/tenants"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              aria-label="Back to tenants"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <h1 className="text-2xl font-bold tracking-tight text-[var(--primary)]">
              Add Tenant
            </h1>
          </div>
          <p className="mt-1 text-xs sm:text-sm text-slate-500 pl-10">
            Fill the form to add tenant details.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setQrOpen(true)}
          className="inline-flex items-center gap-2 rounded-xl border border-[var(--primary)]/40 bg-white px-4 py-2 text-xs sm:text-sm font-bold text-[var(--primary)] shadow-2xs hover:bg-[var(--accent)]/60 cursor-pointer transition"
        >
          <QrCode className="h-4 w-4" />
          <span>Add Tenant via QR</span>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* ─── SECTION 1: Tenant Details ─── */}
        <FadeSection delay={0.02}>
          <section className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-xs space-y-5">
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-[var(--primary)] text-xs font-bold text-[var(--primary)]">
                1
              </span>
              <h2 className="text-base font-bold text-[var(--primary)]">
                Tenant Details
              </h2>
            </div>

            {/* Row 1: Name | Contact Number (+ WhatsApp) | Tenant Type */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-start">
              <label className="block text-xs font-semibold text-slate-700">
                Name
                <input
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Add Tenant Name"
                  autoComplete="name"
                  className="workspace-input mt-1.5"
                />
              </label>

              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-700">
                  Contact Number
                  <div className="mt-1.5 flex items-center rounded-xl border border-[var(--border-strong)] bg-[var(--field)] overflow-hidden focus-within:border-[var(--primary)] transition">
                    <span className="inline-flex items-center gap-1 bg-slate-100 px-2.5 py-2 text-xs font-bold text-slate-700 border-r border-slate-200 shrink-0">
                      <span>🇮🇳</span>
                      <span>+91</span>
                    </span>
                    <input
                      required
                      type="tel"
                      maxLength={10}
                      value={mobile}
                      onChange={(e) =>
                        setMobile(e.target.value.replace(/\D/g, "").slice(0, 10))
                      }
                      placeholder="10-digit mobile"
                      className="w-full px-3 py-2 text-sm bg-transparent outline-none"
                    />
                  </div>
                </label>

                <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={whatsappReminder}
                    onChange={(e) => setWhatsappReminder(e.target.checked)}
                    className="h-4 w-4 rounded accent-[var(--primary)]"
                  />
                  <span>Send Whatsapp Rent Reminder</span>
                </label>
              </div>

              <label className="block text-xs font-semibold text-slate-700">
                Tenant Type
                <select
                  value={tenantTypeChoice}
                  onChange={(e) => setTenantTypeChoice(e.target.value)}
                  className="workspace-input mt-1.5"
                >
                  {TENANT_TYPE_OPTIONS.map((opt) => (
                    <option key={opt.label} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {/* Row 2: Property | Room & Bed | Other Details */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <label className="block text-xs font-semibold text-slate-700">
                Property
                <select
                  required
                  value={propertyId}
                  onChange={(e) => {
                    setPropertyId(e.target.value);
                    setRoomId("");
                    setBedId("");
                    setRentOverride(null);
                    setDueDayOverride(null);
                    setMeterId("");
                  }}
                  className="workspace-input mt-1.5"
                >
                  <option value="">Select Property…</option>
                  {(propertiesQuery.data?.data ?? []).map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </label>

              {/* Room & Bed Selector with Floor & Bed Pills */}
              <div className="relative">
                <span className="block text-xs font-semibold text-slate-700">
                  Room
                </span>
                <button
                  type="button"
                  disabled={!propertyId}
                  onClick={() => setRoomPickerOpen((v) => !v)}
                  className="workspace-input mt-1.5 flex items-center justify-between text-left cursor-pointer disabled:opacity-50"
                >
                  <span className={cn("truncate", !selectedRoomObj && "text-slate-400")}>
                    {selectedRoomObj
                      ? `Room ${selectedRoomObj.roomNumber}${
                          selectedBedObj ? ` · ${selectedBedObj.bedNumber}` : ""
                        }`
                      : "Select Room & Bed"}
                  </span>
                  <ChevronDown className="h-4 w-4 text-slate-400 shrink-0" />
                </button>

                {roomPickerOpen && (
                  <div className="absolute left-0 right-0 z-40 mt-1.5 max-h-72 overflow-y-auto rounded-xl border border-slate-200 bg-white p-2 shadow-xl">
                    <button
                      type="button"
                      onClick={() => {
                        setRoomId("");
                        setBedId("");
                        setRoomPickerOpen(false);
                      }}
                      className="w-full rounded-lg px-2.5 py-1.5 text-left text-xs font-semibold text-slate-500 hover:bg-slate-50 cursor-pointer"
                    >
                      Leave Unassigned
                    </button>

                    {sortedRooms.length === 0 ? (
                      <p className="px-2.5 py-3 text-xs text-slate-500">
                        No rentable rooms in this property.
                      </p>
                    ) : (
                      sortedRooms.map((room: any) => {
                        const roomBeds = [...(room.beds ?? [])].sort((a: any, b: any) =>
                          compareNatural(a.bedNumber, b.bedNumber)
                        );
                        return (
                          <div
                            key={room.id}
                            className="mt-1.5 rounded-xl border border-slate-100 p-2 hover:border-slate-200"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  setRoomId(room.id);
                                  const firstVacant = roomBeds.find(
                                    (b: any) =>
                                      b.status === "AVAILABLE" && !b.isDisabledForRent
                                  );
                                  setBedId(firstVacant?.id ?? "");
                                  setRentOverride(null);
                                  setRoomPickerOpen(false);
                                }}
                                className="text-xs font-bold text-slate-900 hover:text-[var(--primary)] cursor-pointer"
                              >
                                Room {room.roomNumber} · Floor {room.floor}
                              </button>
                              <span className="text-[11px] font-semibold text-slate-500">
                                {formatINR(room.rentAmount)}/bed
                              </span>
                            </div>

                            {roomBeds.length > 0 && (
                              <div className="mt-1.5 flex flex-wrap gap-1.5">
                                {roomBeds.map((b: any) => {
                                  const isAvail =
                                    b.status === "AVAILABLE" && !b.isDisabledForRent;
                                  const isPicked = roomId === room.id && bedId === b.id;
                                  return (
                                    <button
                                      key={b.id}
                                      type="button"
                                      disabled={!isAvail}
                                      onClick={() => {
                                        setRoomId(room.id);
                                        setBedId(b.id);
                                        setRentOverride(null);
                                        setRoomPickerOpen(false);
                                      }}
                                      className={cn(
                                        "rounded-lg border px-2 py-1 text-[11px] font-semibold transition",
                                        isPicked
                                          ? "border-[var(--primary)] bg-[var(--primary)] text-white"
                                          : isAvail
                                            ? "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 cursor-pointer"
                                            : "border-slate-200 bg-slate-100 text-slate-400 cursor-not-allowed"
                                      )}
                                    >
                                      {b.bedNumber} · {isAvail ? "Vacant" : "Occupied"}
                                    </button>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>
                )}
              </div>

              <div>
                <span className="block text-xs font-semibold text-slate-700">
                  Other Details
                </span>
                <button
                  type="button"
                  onClick={() => setOtherDetailsOpen(true)}
                  className="workspace-input mt-1.5 flex items-center justify-between text-left cursor-pointer"
                >
                  <span className="text-slate-700 font-medium truncate">
                    {otherDetailsFilledCount > 0
                      ? `${otherDetailsFilledCount} details added`
                      : "Add Other Details"}
                  </span>
                  <ChevronDown className="h-4 w-4 text-slate-400 shrink-0" />
                </button>
              </div>
            </div>

            {/* Temp Bed Toggle Card matching RentOK */}
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs sm:text-sm font-bold text-slate-900">
                      Is this a temp bed?
                    </span>
                    {isTempBed && (
                      <span className="rounded-full bg-[var(--accent)] px-2 py-0.5 text-[10px] font-bold text-[var(--primary)]">
                        Temp
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {isTempBed
                      ? "Set when the tenant will move out and where they're going next"
                      : "Turn on if this is a temporary bed"}
                  </p>
                </div>

                <label className="relative inline-flex cursor-pointer items-center">
                  <input
                    type="checkbox"
                    checked={isTempBed}
                    onChange={(e) => setIsTempBed(e.target.checked)}
                    className="peer sr-only"
                  />
                  <span className="h-6 w-11 rounded-full bg-slate-300 transition peer-checked:bg-[var(--primary)] after:absolute after:top-0.5 after:left-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow-xs after:transition-transform peer-checked:translate-x-0 peer-checked:after:translate-x-5" />
                </label>
              </div>

              <SmoothCollapse open={isTempBed}>
                <div className="mt-3 pt-3 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="block text-xs font-semibold text-slate-700">
                    Moving to (next room)
                    <div className="relative mt-1 flex items-center">
                      <BedDouble className="absolute left-3 h-4 w-4 text-slate-400 pointer-events-none" />
                      <select
                        value={tempNextRoomId}
                        onChange={(e) => setTempNextRoomId(e.target.value)}
                        className="workspace-input !pl-9 !min-h-9 !text-xs"
                      >
                        <option value="">Pick next room…</option>
                        {sortedRooms.map((r: any) => (
                          <option key={r.id} value={r.id}>
                            Room {r.roomNumber} (Floor {r.floor})
                          </option>
                        ))}
                      </select>
                    </div>
                  </label>

                  <label className="block text-xs font-semibold text-slate-700">
                    Schedule date
                    <input
                      type="date"
                      min={todayIst}
                      value={tempScheduleDate}
                      onChange={(e) => setTempScheduleDate(e.target.value)}
                      className="workspace-input mt-1 !min-h-9 !text-xs"
                    />
                  </label>
                </div>
              </SmoothCollapse>
            </div>

            {/* Row 4: Booked By | Referred By */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <span className="block text-xs font-semibold text-slate-700">
                  Booked By
                </span>
                <button
                  type="button"
                  onClick={() => setBookedByOpen(true)}
                  className="workspace-input mt-1.5 flex items-center justify-between text-left cursor-pointer"
                >
                  <span className={cn("truncate", bookedByNames.length === 0 && "text-slate-500")}>
                    {bookedByNames.length > 0
                      ? bookedByNames.join(", ")
                      : "Select Booked By"}
                  </span>
                  <ChevronDown className="h-4 w-4 text-slate-400 shrink-0" />
                </button>
              </div>

              <div>
                <span className="block text-xs font-semibold text-slate-700">
                  Referred By
                </span>
                <button
                  type="button"
                  onClick={() => setReferredByOpen(true)}
                  className="workspace-input mt-1.5 flex items-center justify-between text-left cursor-pointer"
                >
                  <span className={cn("truncate", !referredBy && "text-slate-500")}>
                    {referredBy || "Select Referred By"}
                  </span>
                  <ChevronDown className="h-4 w-4 text-slate-400 shrink-0" />
                </button>
              </div>
            </div>
          </section>
        </FadeSection>

        {/* ─── SECTION 2: Stay Details ─── */}
        <FadeSection delay={0.06}>
          <section className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-xs space-y-5">
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-[var(--primary)] text-xs font-bold text-[var(--primary)]">
                2
              </span>
              <h2 className="text-base font-bold text-[var(--primary)]">
                Stay Details
              </h2>
            </div>

            {/* Stay Type Radio */}
            <div>
              <span className="block text-xs font-semibold text-slate-700 mb-2">
                Stay Type
              </span>
              <div className="flex flex-wrap items-center gap-5">
                {(
                  [
                    { value: "LONG_TERM", label: "Long Stay" },
                    { value: "SHORT_TERM", label: "Short Stay" },
                  ] as const
                ).map((item) => (
                  <label
                    key={item.value}
                    className="inline-flex items-center gap-2 text-sm font-semibold text-slate-800 cursor-pointer"
                  >
                    <input
                      type="radio"
                      name="stayType"
                      checked={stayType === item.value}
                      onChange={() => setStayType(item.value)}
                      className="h-4 w-4 accent-[var(--primary)]"
                    />
                    <span>{item.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Move-in / Move-out */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block text-xs font-semibold text-slate-700">
                Move-in
                <input
                  required
                  type="date"
                  value={moveInDate}
                  onChange={(e) => setMoveInDate(e.target.value)}
                  className="workspace-input mt-1.5"
                />
              </label>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Move-out
                  <input
                    type="date"
                    min={moveInDate}
                    value={moveOutDate}
                    onChange={(e) => setMoveOutDate(e.target.value)}
                    className="workspace-input mt-1.5"
                  />
                </label>
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {[
                    { m: 3, label: "3M" },
                    { m: 6, label: "6M" },
                    { m: 11, label: "11M" },
                    { m: 12, label: "1Y" },
                  ].map((d) => (
                    <button
                      key={d.m}
                      type="button"
                      onClick={() => setMoveOutDate(addCalendarMonths(moveInDate, d.m))}
                      className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-semibold text-slate-600 hover:border-[var(--primary)] hover:text-[var(--primary)] cursor-pointer transition"
                    >
                      +{d.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {stayType === "SHORT_TERM" ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block text-xs font-semibold text-slate-700">
                  Check-in Time
                  <input
                    type="time"
                    value={checkInTime}
                    onChange={(e) => setCheckInTime(e.target.value)}
                    className="workspace-input mt-1.5"
                  />
                </label>
                <label className="block text-xs font-semibold text-slate-700">
                  Check-out Time
                  <input
                    type="time"
                    value={checkOutTime}
                    onChange={(e) => setCheckOutTime(e.target.value)}
                    className="workspace-input mt-1.5"
                  />
                </label>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <label className="block text-xs font-semibold text-slate-700">
                  Lock-in Period
                  <select
                    value={lockInMonths}
                    onChange={(e) => setLockInMonths(Number(e.target.value))}
                    className="workspace-input mt-1.5"
                  >
                    {LOCK_IN_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block text-xs font-semibold text-slate-700">
                  Notice Period
                  <select
                    value={noticeDays}
                    onChange={(e) => setNoticeDays(Number(e.target.value))}
                    className="workspace-input mt-1.5"
                  >
                    {NOTICE_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block text-xs font-semibold text-slate-700">
                  Agreement Period
                  <select
                    value={agreementMonths}
                    onChange={(e) => setAgreementMonths(Number(e.target.value))}
                    className="workspace-input mt-1.5"
                  >
                    {AGREEMENT_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            )}

            {/* Rental Terms Sub-Section */}
            <div className="pt-2 border-t border-slate-100 space-y-4">
              <h3 className="text-sm font-bold text-slate-800">Rental Terms</h3>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <label className="block text-xs font-semibold text-slate-700">
                  Fixed Rent
                  <div className="mt-1.5 flex items-center rounded-xl border border-[var(--border-strong)] bg-[var(--field)] overflow-hidden focus-within:border-[var(--primary)]">
                    <span className="px-3 py-2 text-xs font-bold text-slate-600 bg-slate-100 border-r border-slate-200">
                      ₹
                    </span>
                    <input
                      required
                      type="number"
                      min="1"
                      step="1"
                      max="21474836.47"
                      value={rentInput}
                      onChange={(e) => setRentOverride(e.target.value)}
                      placeholder="Amount"
                      className="w-full px-3 py-2 text-sm bg-transparent outline-none"
                    />
                  </div>
                </label>

                <label className="block text-xs font-semibold text-slate-700">
                  Rental Frequency
                  <select
                    value={frequency}
                    onChange={(e) => setFrequency(Number(e.target.value))}
                    className="workspace-input mt-1.5"
                  >
                    {FREQUENCY_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label} ({opt.hint})
                      </option>
                    ))}
                  </select>
                </label>

                {stayType === "LONG_TERM" && (
                  <div className="relative">
                    <span className="block text-xs font-semibold text-slate-700">
                      Add Rent On
                    </span>
                    <button
                      type="button"
                      onClick={() => setRentDayPopoverOpen((v) => !v)}
                      className="workspace-input mt-1.5 flex items-center justify-between text-left cursor-pointer"
                    >
                      <span>{ordinalDay(effectiveDueDay)}</span>
                      <CalendarDays className="h-4 w-4 text-[var(--primary)]" />
                    </button>

                    {rentDayPopoverOpen && (
                      <div className="absolute right-0 z-40 mt-1.5 w-64 rounded-2xl border border-slate-200 bg-white p-3 shadow-xl">
                        <p className="text-xs font-bold text-slate-800">
                          Rent Addition Cycle
                        </p>
                        <p className="text-[11px] text-slate-500 mb-2">
                          Rent auto-generates on this day each billing cycle.
                        </p>
                        <div className="grid grid-cols-7 gap-1">
                          {Array.from({ length: 28 }, (_, i) => i + 1).map((d) => (
                            <button
                              key={d}
                              type="button"
                              onClick={() => {
                                setDueDayOverride(d);
                                setRentDayPopoverOpen(false);
                              }}
                              className={cn(
                                "h-7 rounded-lg text-[11px] font-semibold cursor-pointer transition",
                                effectiveDueDay === d
                                  ? "bg-[var(--primary)] text-white"
                                  : "hover:bg-[var(--accent)] text-slate-700"
                              )}
                            >
                              {d}
                            </button>
                          ))}
                        </div>
                        <div className="mt-2 pt-2 border-t border-slate-100 flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setDueDayOverride(1);
                              setRentDayPopoverOpen(false);
                            }}
                            className="flex-1 rounded-lg bg-slate-100 px-2 py-1 text-[10px] font-semibold text-slate-700 hover:bg-slate-200 cursor-pointer"
                          >
                            1st of month
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const doj = Math.min(28, Number(moveInDate.slice(8, 10)) || 1);
                              setDueDayOverride(doj);
                              setRentDayPopoverOpen(false);
                            }}
                            className="flex-1 rounded-lg bg-slate-100 px-2 py-1 text-[10px] font-semibold text-slate-700 hover:bg-slate-200 cursor-pointer"
                          >
                            Move-in Day (DOJ)
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                <label className="block text-xs font-semibold text-slate-700">
                  Regular Security Deposit
                  <div className="mt-1.5 flex items-center rounded-xl border border-[var(--border-strong)] bg-[var(--field)] overflow-hidden focus-within:border-[var(--primary)]">
                    <span className="px-3 py-2 text-xs font-bold text-slate-600 bg-slate-100 border-r border-slate-200">
                      ₹
                    </span>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={deposit}
                      onChange={(e) => {
                        setDeposit(e.target.value);
                        setIncludeDepositRow(true);
                      }}
                      placeholder="0"
                      className="w-full px-3 py-2 text-sm bg-transparent outline-none"
                    />
                  </div>
                </label>

                <label className="block text-xs font-semibold text-slate-700">
                  Electricity Meter
                  <div className="relative mt-1.5 flex items-center">
                    <Zap className="absolute left-3 h-4 w-4 text-slate-400 pointer-events-none" />
                    <select
                      value={meterId}
                      onChange={(e) => setMeterId(e.target.value)}
                      className="workspace-input !pl-9"
                    >
                      <option value="">Add Electricity Meter (optional)</option>
                      {(metersQuery.data ?? []).map((m: any) => (
                        <option key={m.id} value={m.id}>
                          {m.name || `Meter ${m.meterNumber || m.id.slice(0, 6)}`}
                        </option>
                      ))}
                    </select>
                  </div>
                </label>
              </div>
            </div>
          </section>
        </FadeSection>

        {/* ─── SECTION 3: Payment Details ─── */}
        <FadeSection delay={0.1}>
          <section className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-xs space-y-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-[var(--primary)] text-xs font-bold text-[var(--primary)]">
                3
              </span>
              <h2 className="text-base font-bold text-[var(--primary)]">
                Payment Details
              </h2>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-sm font-semibold text-slate-800">
                Opening Balance
              </span>
              <button
                type="button"
                onClick={() => setOtherDuesOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--primary)]/40 bg-white px-3.5 py-1.5 text-xs font-bold text-[var(--primary)] hover:bg-[var(--accent)]/50 cursor-pointer transition"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Other Dues</span>
              </button>
            </div>

            {/* Opening Balance Table matching RentOK */}
            <div className="rounded-xl border border-slate-200 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      <th className="py-3 px-4">Due Type</th>
                      <th className="py-3 px-4">Due For</th>
                      <th className="py-3 px-4">Due Amount</th>
                      <th className="py-3 px-4">Collection</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                    {displayRows.length === 0 ? (
                      <tr>
                        <td
                          colSpan={5}
                          className="py-6 px-4 text-center text-xs text-slate-500"
                        >
                          Enter Fixed Rent or Security Deposit above, or click{" "}
                          <strong className="text-[var(--primary)]">+ Other Dues</strong> to add opening charges.
                        </td>
                      </tr>
                    ) : (
                      displayRows.map((row) => (
                        <tr
                          key={row.id}
                          onClick={() => setEditingDue(row)}
                          className="hover:bg-[var(--secondary)]/40 cursor-pointer transition"
                        >
                          <td className="py-3 px-4 font-semibold text-slate-900">
                            {row.label}
                          </td>
                          <td className="py-3 px-4 text-slate-500 text-xs">
                            {row.end
                              ? `${formatDate(row.date)} – ${formatDate(row.end)}`
                              : row.kind === "DEPOSIT_SYSTEM"
                                ? "One Time"
                                : formatDate(row.date)}
                          </td>
                          <td className="py-3 px-4 font-bold text-rose-600 tabular-nums">
                            {formatINR(toPaise(row.amount) || 0)}
                          </td>
                          <td className="py-3 px-4 font-bold text-emerald-600 tabular-nums">
                            {formatINR(toPaise(row.collected || "0") || 0)}
                          </td>
                          <td
                            className="py-3 px-4 text-right"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                aria-label="Edit due"
                                onClick={() => setEditingDue(row)}
                                className="rounded-lg p-1.5 text-[var(--primary)] hover:bg-[var(--accent)] cursor-pointer transition"
                              >
                                <Edit3 className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                aria-label="Delete due"
                                onClick={() => {
                                  if (row.kind === "RENT_SYSTEM") setIncludeRent(false);
                                  else if (row.kind === "DEPOSIT_SYSTEM") {
                                    setIncludeDepositRow(false);
                                    setDeposit("0");
                                  } else {
                                    setExtraEntries((prev) =>
                                      prev.filter((item) => item.id !== row.id)
                                    );
                                  }
                                }}
                                className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50 cursor-pointer transition"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[var(--secondary)]/60 px-4 py-2.5 text-xs">
              <div className="flex flex-wrap items-center gap-4">
                <span>
                  Total Opening Dues:{" "}
                  <strong className="text-slate-900">{formatINR(totalDueSummary)}</strong>
                </span>
                <span>
                  Collected Now:{" "}
                  <strong className="text-emerald-700">{formatINR(totalCollectedSummary)}</strong>
                </span>
                <span>
                  Net Balance:{" "}
                  <strong className="text-rose-700">
                    {formatINR(Math.max(0, totalDueSummary - totalCollectedSummary))}
                  </strong>
                </span>
              </div>
              {!includeRent && frequency > 0 && (
                <button
                  type="button"
                  onClick={() => setIncludeRent(true)}
                  className="font-bold text-[var(--primary)] hover:underline cursor-pointer"
                >
                  + Restore Opening Rent
                </button>
              )}
            </div>
          </section>
        </FadeSection>

        {(error || createMutation.error) && (
          <p
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700"
          >
            {error || createMutation.error?.message}
          </p>
        )}

        {/* Sticky Footer Bar matching RentOK */}
        <div className="fixed bottom-14 lg:bottom-0 left-0 right-0 z-30 border-t border-slate-200 bg-white/95 backdrop-blur-md px-4 sm:px-8 py-3.5 shadow-lg">
          <div className="mx-auto max-w-[900px] flex items-center justify-between gap-3">
            <p className="hidden sm:block text-xs text-slate-500">
              Net payable upon onboarding:{" "}
              <strong className="text-slate-900">
                {formatINR(Math.max(0, totalDueSummary - totalCollectedSummary))}
              </strong>
            </p>
            <button
              type="submit"
              disabled={createMutation.isPending || createMutation.isSuccess}
              className="workspace-button primary ml-auto min-w-[160px] !min-h-10 font-bold shadow-md disabled:opacity-60"
            >
              {createMutation.isPending ? "Adding Tenant…" : "Add Tenant"}
            </button>
          </div>
        </div>
      </form>

      {/* Side Drawers */}
      <AddTenantQrDrawer
        open={qrOpen}
        onOpenChange={setQrOpen}
        initialPropertyId={propertyId || selectedProperty || ""}
      />

      <OtherDetailsDrawer
        open={otherDetailsOpen}
        onOpenChange={setOtherDetailsOpen}
        values={otherDetails}
        onSave={setOtherDetails}
      />

      <BookedByDrawer
        open={bookedByOpen}
        onOpenChange={setBookedByOpen}
        propertyId={propertyId}
        selectedNames={bookedByNames}
        onSave={setBookedByNames}
      />

      <ReferredByDrawer
        open={referredByOpen}
        onOpenChange={setReferredByOpen}
        value={referredBy}
        onSave={setReferredBy}
      />

      <OtherDuesDrawer
        open={otherDuesOpen}
        onOpenChange={setOtherDuesOpen}
        defaultDate={moveInDate}
        onAddSelected={(rows) => setExtraEntries((prev) => [...prev, ...rows])}
      />

      <EditDueDrawer
        due={editingDue}
        onClose={() => setEditingDue(null)}
        onSave={(updated) => {
          if (updated.id === "__system_rent__") {
            setRentOverride(String((Number(updated.amount) || 0) / effectiveFreq));
            setOpeningRentCollected(updated.collected || "0");
            setOpeningRentMode(updated.mode || "UPI");
          } else if (updated.id === "__system_deposit__") {
            setDeposit(updated.amount || "0");
            setOpeningDepositCollected(updated.collected || "0");
            setOpeningDepositMode(updated.mode || "UPI");
          } else {
            setExtraEntries((prev) =>
              prev.map((item) => (item.id === updated.id ? updated : item))
            );
          }
        }}
      />
    </div>
  );
}
