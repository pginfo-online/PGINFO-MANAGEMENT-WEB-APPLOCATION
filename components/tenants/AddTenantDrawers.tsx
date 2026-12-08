"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import * as Dialog from "@radix-ui/react-dialog";
import { useQuery } from "@tanstack/react-query";
import { QRCodeCanvas } from "qrcode.react";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Banknote,
  Building2,
  Check,
  ChevronDown,
  Copy,
  CreditCard,
  Download,
  Landmark,
  MessageCircle,
  Plus,
  QrCode,
  Search,
  Share2,
  Smartphone,
  Wallet,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api/client";
import { compareFloors, compareNatural } from "@/lib/sorting";
import { cn, formatINR } from "@/lib/utils";
import { EASE_SMOOTH, SPRINGS, SmoothCollapse } from "../motion/MotionPrimitives";

export const LIVE_PUBLIC_ORIGIN = (
  process.env.NEXT_PUBLIC_PUBLIC_APP_URL || "https://www.pginfo.in"
).replace(/\/+$/, "");

export interface OtherDetailsValues {
  remarks: string;
  email: string;
  alternatePhone: string;
  foodPreference: string;
  dob: string;
  gender: string;
  bloodGroup: string;
  currentAddress: string;
  permanentAddress: string;
  nationality: string;
  gstNumber: string;
  panNumber: string;
  companyName: string;
  companyAddress: string;
  businessOwnerName: string;
  fatherName: string;
  fatherPhone: string;
  fatherOccupation: string;
  motherName: string;
  motherPhone: string;
  motherOccupation: string;
  guardianName: string;
  guardianPhone: string;
  guardianAddress: string;
  accountNumber: string;
  ifscCode: string;
  upiId: string;
}

export const INITIAL_OTHER_DETAILS: OtherDetailsValues = {
  remarks: "",
  email: "",
  alternatePhone: "",
  foodPreference: "",
  dob: "",
  gender: "",
  bloodGroup: "",
  currentAddress: "",
  permanentAddress: "",
  nationality: "",
  gstNumber: "",
  panNumber: "",
  companyName: "",
  companyAddress: "",
  businessOwnerName: "",
  fatherName: "",
  fatherPhone: "",
  fatherOccupation: "",
  motherName: "",
  motherPhone: "",
  motherOccupation: "",
  guardianName: "",
  guardianPhone: "",
  guardianAddress: "",
  accountNumber: "",
  ifscCode: "",
  upiId: "",
};

const REFERRAL_SOURCES = [
  "Direct Walk-in",
  "PgInfo Website (pginfo.in)",
  "Existing Tenant",
  "Justdial",
  "NoBroker",
  "MagicBricks",
  "Housing",
  "Broker",
  "Google",
  "Instagram",
  "Facebook",
  "Other",
];

export const OTHER_DUE_CATALOG: { type: string; label: string }[] = [
  { type: "ELECTRICITY", label: "Electricity Meter" },
  { type: "OTHER", label: "Joining Fee" },
  { type: "OTHER", label: "Police Verification" },
  { type: "OTHER", label: "Mess" },
  { type: "ELECTRICITY", label: "Electricity Bill" },
  { type: "LATE_FEE", label: "Manual Late Fine" },
  { type: "OTHER", label: "Wifi" },
  { type: "MAINTENANCE", label: "Maintenance Bill" },
  { type: "OTHER", label: "Laundry Bill" },
  { type: "OTHER", label: "Rental Agreement Charges" },
  { type: "RENT", label: "3 Months Rent Package" },
  { type: "RENT", label: "6 Months Rent Package" },
  { type: "RENT", label: "9 Months Rent Package" },
  { type: "RENT", label: "Yearly Rent Package" },
  { type: "OTHER", label: "Others" },
];

const PAYMENT_MODE_TILES: {
  id: string;
  label: string;
  mode: "CASH" | "UPI" | "BANK_TRANSFER" | "CHEQUE" | "OTHER";
  Icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "CASH", label: "Cash", mode: "CASH", Icon: Banknote },
  { id: "GPAY", label: "GPay", mode: "UPI", Icon: Smartphone },
  { id: "PHONEPE", label: "PhonePe", mode: "UPI", Icon: Smartphone },
  { id: "PAYTM", label: "Paytm", mode: "UPI", Icon: Smartphone },
  { id: "UPI", label: "UPI", mode: "UPI", Icon: Wallet },
  { id: "BANK", label: "Bank", mode: "BANK_TRANSFER", Icon: Landmark },
  { id: "CARD", label: "Card", mode: "OTHER", Icon: CreditCard },
  { id: "CHEQUE", label: "Cheque", mode: "CHEQUE", Icon: CreditCard },
  { id: "OTHER", label: "Other", mode: "OTHER", Icon: Wallet },
];

export interface EditableDueRow {
  id: string;
  label: string;
  type: string;
  amount: string;
  collected: string;
  date: string;
  end: string;
  mode: string;
  description: string;
}

/* ────────────────────────────── Add Tenant via QR Drawer ────────────────────────────── */

export function AddTenantQrDrawer({
  open,
  onOpenChange,
  initialPropertyId,
}: {
  open: boolean;
  onOpenChange: (next: boolean) => void;
  initialPropertyId: string;
}) {
  const [propertyId, setPropertyId] = useState(initialPropertyId);
  const [roomId, setRoomId] = useState("");
  const [generated, setGenerated] = useState(false);

  const effectivePropertyId = propertyId || initialPropertyId;

  const properties = useQuery({
    queryKey: ["properties", "qr-picker"],
    queryFn: ({ signal }) => api.properties.selector({ limit: 50 }, signal),
    enabled: open,
  });

  const rooms = useQuery({
    queryKey: ["rooms", effectivePropertyId, "qr-picker"],
    queryFn: () => api.rooms.listByProperty(effectivePropertyId),
    enabled: open && Boolean(effectivePropertyId),
  });

  const sortedRooms = useMemo(() => {
    return [...(rooms.data ?? [])].sort((a: any, b: any) => {
      const f = compareFloors(a.floor, b.floor);
      return f !== 0 ? f : compareNatural(a.roomNumber, b.roomNumber);
    });
  }, [rooms.data]);

  const selectedProperty = (properties.data?.data ?? []).find(
    (p) => p.id === effectivePropertyId
  );
  const selectedRoom = sortedRooms.find((r: any) => r.id === roomId);

  const joinPath = `/join?propertyId=${encodeURIComponent(effectivePropertyId)}${
    roomId ? `&roomId=${encodeURIComponent(roomId)}` : ""
  }`;
  const liveJoinUrl = `${LIVE_PUBLIC_ORIGIN}${joinPath}`;

  const handleDownloadPoster = () => {
    const qrCanvas = document.getElementById("tenant-join-qr-canvas") as HTMLCanvasElement | null;
    if (!qrCanvas) {
      toast.error("Generate the QR code first");
      return;
    }
    const poster = document.createElement("canvas");
    poster.width = 760;
    poster.height = 980;
    const ctx = poster.getContext("2d");
    if (!ctx) return;

    // White poster card background
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, poster.width, poster.height);

    // Branded plum header
    const grad = ctx.createLinearGradient(0, 0, poster.width, 200);
    grad.addColorStop(0, "#4a2d4b");
    grad.addColorStop(1, "#793f73");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, poster.width, 220);

    ctx.fillStyle = "rgba(255,255,255,0.82)";
    ctx.font = "600 22px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("PGINFO TENANT SELF-ONBOARDING", poster.width / 2, 74);

    ctx.fillStyle = "#ffffff";
    ctx.font = "700 40px system-ui, -apple-system, sans-serif";
    const propTitle = selectedProperty?.name ?? "Selected Property";
    ctx.fillText(propTitle.slice(0, 28), poster.width / 2, 134);

    if (selectedRoom) {
      ctx.fillStyle = "rgba(255,255,255,0.92)";
      ctx.font = "600 24px system-ui, -apple-system, sans-serif";
      ctx.fillText(`Room ${selectedRoom.roomNumber}`, poster.width / 2, 180);
    }

    // QR frame
    ctx.fillStyle = "#f8f4f8";
    ctx.strokeStyle = "#e2d4e3";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(130, 270, 500, 500, 28);
    ctx.fill();
    ctx.stroke();

    ctx.drawImage(qrCanvas, 180, 320, 400, 400);

    ctx.fillStyle = "#1e293b";
    ctx.font = "700 26px system-ui, -apple-system, sans-serif";
    ctx.fillText("Scan with any camera to join", poster.width / 2, 835);

    ctx.fillStyle = "#703d70";
    ctx.font = "600 20px system-ui, -apple-system, sans-serif";
    ctx.fillText("www.pginfo.in", poster.width / 2, 882);

    const a = document.createElement("a");
    const slug = propTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    a.download = `pginfo-join-qr-${slug || "property"}.png`;
    a.href = poster.toDataURL("image/png");
    a.click();
    toast.success("QR poster downloaded");
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(liveJoinUrl);
      toast.success("Tenant joining link copied");
    } catch {
      toast.error("Failed to copy link");
    }
  };

  const handleWhatsAppShare = () => {
    const label = selectedProperty?.name ?? "our property";
    const roomNote = selectedRoom ? ` (Room ${selectedRoom.roomNumber})` : "";
    const text = `Hi! Please scan or open this PgInfo link to submit your tenant onboarding details for ${label}${roomNote}: ${liveJoinUrl}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
  };

  const handleNativeShare = async () => {
    const title = `Join ${selectedProperty?.name ?? "PgInfo Property"}`;
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title,
          text: `Submit your tenant onboarding details for ${selectedProperty?.name ?? "our property"}`,
          url: liveJoinUrl,
        });
        return;
      } catch {
        // User cancelled or unsupported
      }
    }
    await handleCopy();
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="workspace-overlay" />
        <Dialog.Content className="workspace-drawer fixed top-0 right-0 bottom-0 z-70 flex w-full sm:w-[520px] flex-col border-l border-slate-200 bg-white shadow-2xl outline-none">
          <div className="flex items-start justify-between gap-3 border-b border-slate-200 px-5 py-4">
            <div className="flex items-start gap-2.5">
              <Dialog.Close
                aria-label="Back"
                className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
              </Dialog.Close>
              <div>
                <Dialog.Title className="text-base font-bold text-slate-900">
                  Add Tenant via QR
                </Dialog.Title>
                <Dialog.Description className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                  Share this QR with a new tenant. When they scan it, they&apos;ll land on the PgInfo tenant-joining flow (<span className="font-semibold text-[var(--primary)]">pginfo.in</span>) and submit their details.
                </Dialog.Description>
              </div>
            </div>
            <Dialog.Close className="workspace-icon shrink-0" aria-label="Close QR drawer">
              <X className="h-4 w-4" />
            </Dialog.Close>
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            <label className="block text-xs font-semibold text-slate-700">
              Select Property
              <select
                value={effectivePropertyId}
                onChange={(e) => {
                  setPropertyId(e.target.value);
                  setRoomId("");
                  setGenerated(false);
                }}
                className="workspace-input mt-1.5"
              >
                <option value="">Choose property…</option>
                {(properties.data?.data ?? []).map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="block text-xs font-semibold text-slate-700">
              Select Room (optional)
              <select
                value={roomId}
                onChange={(e) => {
                  setRoomId(e.target.value);
                  setGenerated(false);
                }}
                disabled={!effectivePropertyId}
                className="workspace-input mt-1.5 disabled:opacity-60"
              >
                <option value="">No specific room</option>
                {sortedRooms.map((r: any) => (
                  <option key={r.id} value={r.id}>
                    Room {r.roomNumber} · {formatINR(r.rentAmount)}/bed
                  </option>
                ))}
              </select>
            </label>

            {!generated ? (
              <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-br from-[var(--secondary)] via-white to-[var(--accent)]/60 p-8 text-center">
                <div className="pointer-events-none select-none opacity-25 blur-[2px]">
                  <div className="mx-auto h-40 w-40 rounded-2xl border-4 border-[var(--primary)]/40 bg-white flex items-center justify-center">
                    <QrCode className="h-24 w-24 text-[var(--primary)]" />
                  </div>
                  <p className="mt-3 text-xs font-bold text-slate-600">
                    {selectedProperty?.name ?? "Select Property"}
                  </p>
                </div>

                <div className="mt-5 flex flex-col items-center gap-2">
                  <button
                    type="button"
                    disabled={!effectivePropertyId}
                    onClick={() => setGenerated(true)}
                    className="workspace-button primary !min-h-10 px-6 text-sm shadow-md disabled:opacity-50"
                  >
                    Generate QR
                  </button>
                  <p className="text-[11px] text-slate-500">
                    Generates a scannable onboarding QR for pginfo.in
                  </p>
                </div>
              </div>
            ) : (
              <motion.div
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={SPRINGS.snappy}
                className="space-y-4"
              >
                <div className="rounded-2xl border border-[var(--border)] bg-[var(--secondary)]/60 p-6 flex flex-col items-center text-center space-y-3">
                  <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                    <QRCodeCanvas
                      id="tenant-join-qr-canvas"
                      value={liveJoinUrl}
                      size={212}
                      level="M"
                      includeMargin
                      fgColor="#2d172e"
                      bgColor="#ffffff"
                    />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      {selectedProperty?.name ?? "Property"}
                      {selectedRoom ? ` · Room ${selectedRoom.roomNumber}` : ""}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Tenants can scan this QR with Google Lens or any mobile camera
                    </p>
                  </div>
                </div>

                {/* Live Domain URL Bar */}
                <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5">
                  <span className="truncate text-xs font-medium text-slate-700 select-all">
                    {liveJoinUrl}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold text-[var(--primary)] hover:bg-[var(--accent)] cursor-pointer transition"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy</span>
                  </button>
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-500 px-1">
                  <span>Submission appears in People → Leads &amp; Bell notifications.</span>
                  <Link
                    href={joinPath}
                    target="_blank"
                    className="font-bold text-[var(--primary)] hover:underline shrink-0"
                  >
                    Preview Form →
                  </Link>
                </div>
              </motion.div>
            )}
          </div>

          <div className="border-t border-slate-200 px-5 py-3.5">
            {!generated ? (
              <Dialog.Close className="workspace-button w-full">Close</Dialog.Close>
            ) : (
              <div className="grid grid-cols-3 gap-2.5">
                <button
                  type="button"
                  onClick={handleDownloadPoster}
                  className="workspace-button !text-xs font-bold"
                >
                  <Download className="h-3.5 w-3.5" /> Download
                </button>
                <button
                  type="button"
                  onClick={handleWhatsAppShare}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700 hover:bg-emerald-100 cursor-pointer transition"
                >
                  <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
                </button>
                <button
                  type="button"
                  onClick={handleNativeShare}
                  className="workspace-button primary !text-xs font-bold"
                >
                  <Share2 className="h-3.5 w-3.5" /> Share
                </button>
              </div>
            )}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

/* ────────────────────────────── Other Details Drawer ────────────────────────────── */

function AccordionSection({
  title,
  open,
  onToggle,
  children,
}: {
  title: string;
  open: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="border-b border-slate-200">
      <button
        type="button"
        aria-expanded={open}
        onClick={onToggle}
        className="flex w-full items-center justify-between py-3.5 px-1 text-left text-sm font-bold text-slate-900 hover:text-[var(--primary)] cursor-pointer transition"
      >
        <span>{title}</span>
        <ChevronDown
          className={cn(
            "h-4 w-4 text-slate-500 transition-transform duration-200",
            open && "rotate-180"
          )}
        />
      </button>
      <SmoothCollapse open={open}>
        <div className="pb-4 space-y-3">{children}</div>
      </SmoothCollapse>
    </div>
  );
}

export function OtherDetailsDrawer({
  open,
  onOpenChange,
  values,
  onSave,
}: {
  open: boolean;
  onOpenChange: (next: boolean) => void;
  values: OtherDetailsValues;
  onSave: (next: OtherDetailsValues) => void;
}) {
  const [draft, setDraft] = useState<OtherDetailsValues>(values);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({
    personal: true,
    gst: false,
    parent: false,
    guardian: false,
    bank: false,
  });

  const toggle = (key: string) =>
    setExpanded((prev) => ({ ...prev, [key]: !prev[key] }));

  const setField = (key: keyof OtherDetailsValues, val: string) =>
    setDraft((prev) => ({ ...prev, [key]: val }));

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        if (next) setDraft(values);
        onOpenChange(next);
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="workspace-overlay" />
        <Dialog.Content className="workspace-drawer fixed top-0 right-0 bottom-0 z-70 flex w-full sm:w-[460px] flex-col border-l border-slate-200 bg-white shadow-2xl outline-none">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
            <Dialog.Title className="text-base font-bold text-slate-900">
              Other Details
            </Dialog.Title>
            <Dialog.Close className="workspace-icon" aria-label="Close Other Details">
              <X className="h-4 w-4" />
            </Dialog.Close>
          </div>

          <div className="flex-1 overflow-y-auto px-5 py-2">
            <AccordionSection
              title="Personal Details"
              open={expanded.personal}
              onToggle={() => toggle("personal")}
            >
              <label className="block text-xs font-semibold text-slate-700">
                Remarks
                <input
                  value={draft.remarks}
                  onChange={(e) => setField("remarks", e.target.value)}
                  placeholder="Add your remarks here"
                  className="workspace-input mt-1 !min-h-9 !text-xs"
                />
              </label>
              <label className="block text-xs font-semibold text-slate-700">
                Email address
                <input
                  type="email"
                  value={draft.email}
                  onChange={(e) => setField("email", e.target.value)}
                  placeholder="Add your email here"
                  className="workspace-input mt-1 !min-h-9 !text-xs"
                />
              </label>
              <label className="block text-xs font-semibold text-slate-700">
                Alternate Contact Number
                <div className="mt-1 flex items-center rounded-xl border border-[var(--border-strong)] bg-[var(--field)] overflow-hidden">
                  <span className="px-2.5 py-2 text-xs font-bold text-slate-600 bg-slate-100 border-r border-slate-200">
                    +91
                  </span>
                  <input
                    type="tel"
                    maxLength={10}
                    value={draft.alternatePhone}
                    onChange={(e) =>
                      setField("alternatePhone", e.target.value.replace(/\D/g, "").slice(0, 10))
                    }
                    placeholder="Alternate Contact Number"
                    className="w-full px-3 py-1.5 text-xs bg-transparent outline-none"
                  />
                </div>
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="block text-xs font-semibold text-slate-700">
                  Food Preference
                  <select
                    value={draft.foodPreference}
                    onChange={(e) => setField("foodPreference", e.target.value)}
                    className="workspace-input mt-1 !min-h-9 !text-xs"
                  >
                    <option value="">Select food preference</option>
                    <option value="No Food">No Food</option>
                    <option value="Vegetarian (No Eggs)">Vegetarian (No Eggs)</option>
                    <option value="Non-Vegetarian">Non-Vegetarian</option>
                    <option value="Eggitarian">Eggitarian</option>
                    <option value="On Demand">On Demand</option>
                  </select>
                </label>
                <label className="block text-xs font-semibold text-slate-700">
                  Date of Birth
                  <input
                    type="date"
                    value={draft.dob}
                    onChange={(e) => setField("dob", e.target.value)}
                    className="workspace-input mt-1 !min-h-9 !text-xs"
                  />
                </label>
                <label className="block text-xs font-semibold text-slate-700">
                  Gender
                  <select
                    value={draft.gender}
                    onChange={(e) => setField("gender", e.target.value)}
                    className="workspace-input mt-1 !min-h-9 !text-xs"
                  >
                    <option value="">Select gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </label>
                <label className="block text-xs font-semibold text-slate-700">
                  Blood Group
                  <select
                    value={draft.bloodGroup}
                    onChange={(e) => setField("bloodGroup", e.target.value)}
                    className="workspace-input mt-1 !min-h-9 !text-xs"
                  >
                    <option value="">Select blood group</option>
                    {["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"].map((bg) => (
                      <option key={bg} value={bg}>
                        {bg}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <label className="block text-xs font-semibold text-slate-700">
                Current Address
                <input
                  value={draft.currentAddress}
                  onChange={(e) => setField("currentAddress", e.target.value)}
                  placeholder="Enter current address"
                  className="workspace-input mt-1 !min-h-9 !text-xs"
                />
              </label>
              <label className="block text-xs font-semibold text-slate-700">
                Permanent Address
                <input
                  value={draft.permanentAddress}
                  onChange={(e) => setField("permanentAddress", e.target.value)}
                  placeholder="Enter permanent address"
                  className="workspace-input mt-1 !min-h-9 !text-xs"
                />
              </label>
              <label className="block text-xs font-semibold text-slate-700">
                Nationality
                <select
                  value={draft.nationality}
                  onChange={(e) => setField("nationality", e.target.value)}
                  className="workspace-input mt-1 !min-h-9 !text-xs"
                >
                  <option value="">Select nationality</option>
                  <option value="Indian">Indian</option>
                  <option value="Other">Other</option>
                </select>
              </label>
            </AccordionSection>

            <AccordionSection
              title="GST Details"
              open={expanded.gst}
              onToggle={() => toggle("gst")}
            >
              <div className="grid grid-cols-2 gap-3">
                <label className="block text-xs font-semibold text-slate-700">
                  GST Number
                  <input
                    value={draft.gstNumber}
                    onChange={(e) => setField("gstNumber", e.target.value)}
                    placeholder="Enter GST number"
                    className="workspace-input mt-1 !min-h-9 !text-xs"
                  />
                </label>
                <label className="block text-xs font-semibold text-slate-700">
                  PAN Number
                  <input
                    value={draft.panNumber}
                    onChange={(e) => setField("panNumber", e.target.value)}
                    placeholder="Enter PAN number"
                    className="workspace-input mt-1 !min-h-9 !text-xs"
                  />
                </label>
              </div>
              <label className="block text-xs font-semibold text-slate-700">
                Company Name
                <input
                  value={draft.companyName}
                  onChange={(e) => setField("companyName", e.target.value)}
                  placeholder="Enter company name"
                  className="workspace-input mt-1 !min-h-9 !text-xs"
                />
              </label>
              <label className="block text-xs font-semibold text-slate-700">
                Company Address
                <input
                  value={draft.companyAddress}
                  onChange={(e) => setField("companyAddress", e.target.value)}
                  placeholder="Enter company address"
                  className="workspace-input mt-1 !min-h-9 !text-xs"
                />
              </label>
            </AccordionSection>

            <AccordionSection
              title="Parent Details"
              open={expanded.parent}
              onToggle={() => toggle("parent")}
            >
              <label className="block text-xs font-semibold text-slate-700">
                Father / Parent Name
                <input
                  value={draft.fatherName}
                  onChange={(e) => setField("fatherName", e.target.value)}
                  placeholder="Enter father or parent name"
                  className="workspace-input mt-1 !min-h-9 !text-xs"
                />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="block text-xs font-semibold text-slate-700">
                  Father Contact
                  <input
                    type="tel"
                    maxLength={10}
                    value={draft.fatherPhone}
                    onChange={(e) =>
                      setField("fatherPhone", e.target.value.replace(/\D/g, "").slice(0, 10))
                    }
                    placeholder="10-digit mobile"
                    className="workspace-input mt-1 !min-h-9 !text-xs"
                  />
                </label>
                <label className="block text-xs font-semibold text-slate-700">
                  Occupation
                  <input
                    value={draft.fatherOccupation}
                    onChange={(e) => setField("fatherOccupation", e.target.value)}
                    placeholder="Occupation"
                    className="workspace-input mt-1 !min-h-9 !text-xs"
                  />
                </label>
              </div>
              <label className="block text-xs font-semibold text-slate-700">
                Mother Name
                <input
                  value={draft.motherName}
                  onChange={(e) => setField("motherName", e.target.value)}
                  placeholder="Enter mother name"
                  className="workspace-input mt-1 !min-h-9 !text-xs"
                />
              </label>
            </AccordionSection>

            <AccordionSection
              title="Local Guardian Details"
              open={expanded.guardian}
              onToggle={() => toggle("guardian")}
            >
              <div className="grid grid-cols-2 gap-3">
                <label className="block text-xs font-semibold text-slate-700">
                  Guardian Name
                  <input
                    value={draft.guardianName}
                    onChange={(e) => setField("guardianName", e.target.value)}
                    placeholder="Guardian name"
                    className="workspace-input mt-1 !min-h-9 !text-xs"
                  />
                </label>
                <label className="block text-xs font-semibold text-slate-700">
                  Guardian Contact
                  <input
                    type="tel"
                    maxLength={10}
                    value={draft.guardianPhone}
                    onChange={(e) =>
                      setField("guardianPhone", e.target.value.replace(/\D/g, "").slice(0, 10))
                    }
                    placeholder="10-digit mobile"
                    className="workspace-input mt-1 !min-h-9 !text-xs"
                  />
                </label>
              </div>
              <label className="block text-xs font-semibold text-slate-700">
                Guardian Address
                <input
                  value={draft.guardianAddress}
                  onChange={(e) => setField("guardianAddress", e.target.value)}
                  placeholder="Guardian address"
                  className="workspace-input mt-1 !min-h-9 !text-xs"
                />
              </label>
            </AccordionSection>

            <AccordionSection
              title="Bank Details"
              open={expanded.bank}
              onToggle={() => toggle("bank")}
            >
              <div className="grid grid-cols-2 gap-3">
                <label className="block text-xs font-semibold text-slate-700">
                  Account Number
                  <input
                    value={draft.accountNumber}
                    onChange={(e) => setField("accountNumber", e.target.value)}
                    placeholder="Enter account number"
                    className="workspace-input mt-1 !min-h-9 !text-xs"
                  />
                </label>
                <label className="block text-xs font-semibold text-slate-700">
                  IFSC Code
                  <input
                    value={draft.ifscCode}
                    onChange={(e) => setField("ifscCode", e.target.value)}
                    placeholder="Enter IFSC code"
                    className="workspace-input mt-1 !min-h-9 !text-xs"
                  />
                </label>
              </div>
              <label className="block text-xs font-semibold text-slate-700">
                UPI ID
                <input
                  value={draft.upiId}
                  onChange={(e) => setField("upiId", e.target.value)}
                  placeholder="Enter UPI ID"
                  className="workspace-input mt-1 !min-h-9 !text-xs"
                />
              </label>
            </AccordionSection>
          </div>

          <div className="border-t border-slate-200 px-5 py-3.5">
            <button
              type="button"
              onClick={() => {
                onSave(draft);
                onOpenChange(false);
              }}
              className="workspace-button primary w-full !min-h-10 font-bold"
            >
              Submit
            </button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

/* ────────────────────────────── Booked By Drawer ────────────────────────────── */

export function BookedByDrawer({
  open,
  onOpenChange,
  propertyId,
  selectedNames,
  onSave,
}: {
  open: boolean;
  onOpenChange: (next: boolean) => void;
  propertyId?: string;
  selectedNames: string[];
  onSave: (next: string[]) => void;
}) {
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<"ALL" | "ADMIN" | "STAFF">("ALL");
  const [draft, setDraft] = useState<string[]>(selectedNames);

  const staffQuery = useQuery({
    queryKey: ["staff", "booked-by", propertyId],
    queryFn: () => api.staff.list({ propertyId: propertyId || undefined, limit: 50 }),
    enabled: open,
  });

  const members = useMemo(() => {
    const raw = staffQuery.data?.data ?? [];
    const fallbackOwner = [
      { id: "owner-self", name: "Owner", role: "Owner", mobile: "" },
      { id: "admin-desk", name: "Front Desk / Admin", role: "Admin", mobile: "" },
    ];
    const combined = [
      ...fallbackOwner,
      ...raw.map((s: any) => {
        const displayName = String(
          s?.name ||
            [s?.firstName, s?.lastName].filter(Boolean).join(" ").trim() ||
            s?.mobile ||
            "Team Member"
        );
        const displayRole = String(
          (typeof s?.designation === "string"
            ? s.designation
            : s?.designation?.name) ||
            s?.role ||
            "Staff"
        );
        return {
          id: s.id,
          name: displayName,
          role: displayRole,
          mobile: String(s?.mobile || ""),
        };
      }),
    ];
    return combined.filter((m) => {
      if (roleFilter === "ADMIN" && !m.role.toLowerCase().includes("admin") && !m.role.toLowerCase().includes("owner")) {
        return false;
      }
      if (roleFilter === "STAFF" && (m.role.toLowerCase().includes("admin") || m.role.toLowerCase().includes("owner"))) {
        return false;
      }
      if (!search.trim()) return true;
      const q = search.trim().toLowerCase();
      return (
        m.name.toLowerCase().includes(q) ||
        m.role.toLowerCase().includes(q) ||
        m.mobile.toLowerCase().includes(q)
      );
    });
  }, [staffQuery.data, roleFilter, search]);

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        if (next) setDraft(selectedNames);
        onOpenChange(next);
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="workspace-overlay" />
        <Dialog.Content className="workspace-drawer fixed top-0 right-0 bottom-0 z-70 flex w-full sm:w-[420px] flex-col border-l border-slate-200 bg-white shadow-2xl outline-none">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
            <Dialog.Title className="text-base font-bold text-slate-900">
              Booked By
            </Dialog.Title>
            <Dialog.Close className="workspace-icon" aria-label="Close Booked By">
              <X className="h-4 w-4" />
            </Dialog.Close>
          </div>

          <div className="p-4 border-b border-slate-100 space-y-3">
            <label className="workspace-search">
              <Search className="h-4 w-4" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search warden name, phone, designation"
              />
            </label>
            <div className="flex gap-1.5">
              {(["ALL", "ADMIN", "STAFF"] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setRoleFilter(tab)}
                  className={cn(
                    "rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer transition",
                    roleFilter === tab
                      ? "bg-[var(--primary)] text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  )}
                >
                  {tab === "ALL" ? "All" : tab === "ADMIN" ? "Admin / Owner" : "Staff"}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-2">
            {members.map((m) => {
              const checked = draft.includes(m.name);
              return (
                <label
                  key={m.id}
                  className={cn(
                    "flex items-center justify-between rounded-xl border px-3.5 py-2.5 cursor-pointer transition",
                    checked
                      ? "border-[var(--primary)] bg-[var(--accent)]/40"
                      : "border-slate-200 hover:bg-slate-50"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--primary)]/15 text-xs font-bold text-[var(--primary)]">
                      {(m.name || "TM").slice(0, 2).toUpperCase()}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{m.name}</p>
                      <p className="text-[11px] text-slate-500">{m.role}</p>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() =>
                      setDraft((prev) =>
                        prev.includes(m.name)
                          ? prev.filter((item) => item !== m.name)
                          : [...prev, m.name]
                      )
                    }
                    className="h-4 w-4 accent-[var(--primary)]"
                  />
                </label>
              );
            })}
          </div>

          <div className="border-t border-slate-200 px-5 py-3.5 flex items-center justify-between gap-3">
            <span className="text-xs font-semibold text-slate-500">
              {draft.length} team member{draft.length === 1 ? "" : "s"} selected
            </span>
            <button
              type="button"
              onClick={() => {
                onSave(draft);
                onOpenChange(false);
              }}
              className="workspace-button primary px-6"
            >
              Done
            </button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

/* ────────────────────────────── Referred By Drawer ────────────────────────────── */

export function ReferredByDrawer({
  open,
  onOpenChange,
  value,
  onSave,
}: {
  open: boolean;
  onOpenChange: (next: boolean) => void;
  value: string;
  onSave: (next: string) => void;
}) {
  const [search, setSearch] = useState("");
  const [draft, setDraft] = useState(value);
  const [customSource, setCustomSource] = useState("");
  const [sources, setSources] = useState(REFERRAL_SOURCES);

  const filtered = sources.filter((s) =>
    s.toLowerCase().includes(search.trim().toLowerCase())
  );

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        if (next) setDraft(value);
        onOpenChange(next);
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="workspace-overlay" />
        <Dialog.Content className="workspace-drawer fixed top-0 right-0 bottom-0 z-70 flex w-full sm:w-[420px] flex-col border-l border-slate-200 bg-white shadow-2xl outline-none">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
            <Dialog.Title className="text-base font-bold text-slate-900">
              Referred By
            </Dialog.Title>
            <Dialog.Close className="workspace-icon" aria-label="Close Referred By">
              <X className="h-4 w-4" />
            </Dialog.Close>
          </div>

          <div className="p-4 border-b border-slate-100 space-y-2.5">
            <label className="workspace-search">
              <Search className="h-4 w-4" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Type to search referral source"
              />
            </label>
            <div className="flex gap-2">
              <input
                value={customSource}
                onChange={(e) => setCustomSource(e.target.value)}
                placeholder="Add custom source…"
                className="workspace-input !min-h-8 !text-xs flex-1"
              />
              <button
                type="button"
                disabled={!customSource.trim()}
                onClick={() => {
                  const trimmed = customSource.trim();
                  if (!trimmed) return;
                  if (!sources.includes(trimmed)) setSources((prev) => [trimmed, ...prev]);
                  setDraft(trimmed);
                  setCustomSource("");
                }}
                className="workspace-button !min-h-8 text-xs font-semibold text-[var(--primary)]"
              >
                <Plus className="h-3.5 w-3.5" /> Add New
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-1.5">
            {filtered.map((source) => {
              const selected = draft === source;
              return (
                <label
                  key={source}
                  className={cn(
                    "flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-sm font-medium cursor-pointer transition",
                    selected
                      ? "border-[var(--primary)] bg-[var(--accent)]/40 text-slate-900 font-semibold"
                      : "border-slate-200 text-slate-700 hover:bg-slate-50"
                  )}
                >
                  <span>{source}</span>
                  <input
                    type="radio"
                    name="referred-by-source"
                    checked={selected}
                    onChange={() => setDraft(source)}
                    className="h-4 w-4 accent-[var(--primary)]"
                  />
                </label>
              );
            })}
          </div>

          <div className="border-t border-slate-200 px-5 py-3.5 flex gap-2">
            <button
              type="button"
              onClick={() => {
                onSave("");
                onOpenChange(false);
              }}
              className="workspace-button flex-1"
            >
              Clear
            </button>
            <button
              type="button"
              onClick={() => {
                onSave(draft);
                onOpenChange(false);
              }}
              className="workspace-button primary flex-1"
            >
              Save
            </button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

/* ────────────────────────────── Add Other Dues Drawer ────────────────────────────── */

export function OtherDuesDrawer({
  open,
  onOpenChange,
  defaultDate,
  onAddSelected,
}: {
  open: boolean;
  onOpenChange: (next: boolean) => void;
  defaultDate: string;
  onAddSelected: (rows: EditableDueRow[]) => void;
}) {
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<string[]>([]);

  const items = OTHER_DUE_CATALOG.filter((item) =>
    item.label.toLowerCase().includes(search.trim().toLowerCase())
  );

  const toggleItem = (label: string) => {
    setSelected((prev) =>
      prev.includes(label) ? prev.filter((item) => item !== label) : [...prev, label]
    );
  };

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        if (next) setSelected([]);
        onOpenChange(next);
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="workspace-overlay" />
        <Dialog.Content className="workspace-drawer fixed top-0 right-0 bottom-0 z-70 flex w-full sm:w-[420px] flex-col border-l border-slate-200 bg-white shadow-2xl outline-none">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
            <Dialog.Title className="text-base font-bold text-slate-900">
              Add Other Dues
            </Dialog.Title>
            <Dialog.Close className="workspace-icon" aria-label="Close Other Dues">
              <X className="h-4 w-4" />
            </Dialog.Close>
          </div>

          <div className="p-4 border-b border-slate-100">
            <label className="workspace-search">
              <Search className="h-4 w-4" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search dues here"
              />
            </label>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-2">
            {items.map((item) => {
              const checked = selected.includes(item.label);
              return (
                <label
                  key={item.label}
                  className={cn(
                    "flex items-center justify-between rounded-xl border px-3.5 py-2.5 cursor-pointer transition",
                    checked
                      ? "border-[var(--primary)] bg-[var(--accent)]/40"
                      : "border-slate-200 hover:bg-slate-50"
                  )}
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{item.label}</p>
                    <p className="text-[11px] text-slate-500">As per consumption</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleItem(item.label)}
                    className="h-4 w-4 accent-[var(--primary)]"
                  />
                </label>
              );
            })}
          </div>

          <div className="border-t border-slate-200 px-5 py-3.5">
            <button
              type="button"
              disabled={selected.length === 0}
              onClick={() => {
                const rows: EditableDueRow[] = selected.map((label) => {
                  const found = OTHER_DUE_CATALOG.find((c) => c.label === label);
                  return {
                    id: crypto.randomUUID(),
                    label,
                    type: found?.type ?? "OTHER",
                    amount: "0",
                    collected: "0",
                    date: defaultDate,
                    end: "",
                    mode: "UPI",
                    description: label,
                  };
                });
                onAddSelected(rows);
                onOpenChange(false);
              }}
              className="workspace-button primary w-full !min-h-10 font-bold disabled:opacity-50"
            >
              Add Selected Dues ({selected.length})
            </button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

/* ────────────────────────────── Edit Due Drawer ────────────────────────────── */

export function EditDueDrawer({
  due,
  onClose,
  onSave,
}: {
  due: EditableDueRow | null;
  onClose: () => void;
  onSave: (updated: EditableDueRow) => void;
}) {
  const [draft, setDraft] = useState<EditableDueRow | null>(due);
  const [dueOpen, setDueOpen] = useState(true);
  const [collectionOpen, setCollectionOpen] = useState(true);
  const [selectedTile, setSelectedTile] = useState("UPI");

  if (due && draft?.id !== due.id) {
    setDraft(due);
  }

  const active = draft ?? due;

  return (
    <Dialog.Root open={Boolean(due)} onOpenChange={(next) => !next && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="workspace-overlay" />
        <Dialog.Content className="workspace-drawer fixed top-0 right-0 bottom-0 z-70 flex w-full sm:w-[460px] flex-col border-l border-slate-200 bg-white shadow-2xl outline-none">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
            <Dialog.Title className="text-base font-bold text-slate-900">
              Edit · {active?.label || "Due"}
            </Dialog.Title>
            <Dialog.Close className="workspace-icon" aria-label="Close Edit Due">
              <X className="h-4 w-4" />
            </Dialog.Close>
          </div>

          {active && (
            <div className="flex-1 overflow-y-auto px-5 py-2 space-y-2">
              <AccordionSection
                title="Due Details"
                open={dueOpen}
                onToggle={() => setDueOpen((v) => !v)}
              >
                <label className="block text-xs font-semibold text-slate-700">
                  Due Amount
                  <div className="mt-1 flex items-center rounded-xl border border-[var(--border-strong)] bg-[var(--field)] overflow-hidden">
                    <span className="px-3 py-2 text-xs font-bold text-slate-600 bg-slate-100 border-r border-slate-200">
                      ₹
                    </span>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={active.amount}
                      onChange={(e) => setDraft({ ...active, amount: e.target.value })}
                      placeholder="Enter due amount"
                      className="w-full px-3 py-1.5 text-sm bg-transparent outline-none"
                    />
                  </div>
                </label>

                <div className="grid grid-cols-2 gap-3">
                  <label className="block text-xs font-semibold text-slate-700">
                    Due Date
                    <input
                      type="date"
                      value={active.date}
                      onChange={(e) => setDraft({ ...active, date: e.target.value })}
                      className="workspace-input mt-1 !min-h-9 !text-xs"
                    />
                  </label>
                  <label className="block text-xs font-semibold text-slate-700">
                    Due End Date
                    <input
                      type="date"
                      value={active.end}
                      min={active.date}
                      onChange={(e) => setDraft({ ...active, end: e.target.value })}
                      className="workspace-input mt-1 !min-h-9 !text-xs"
                    />
                  </label>
                </div>

                <label className="block text-xs font-semibold text-slate-700">
                  Due Description
                  <input
                    value={active.description}
                    onChange={(e) => setDraft({ ...active, description: e.target.value })}
                    placeholder="Enter description"
                    className="workspace-input mt-1 !min-h-9 !text-xs"
                  />
                </label>
              </AccordionSection>

              <AccordionSection
                title="Collection Details"
                open={collectionOpen}
                onToggle={() => setCollectionOpen((v) => !v)}
              >
                <label className="block text-xs font-semibold text-slate-700">
                  Collection Amount
                  <div className="mt-1 flex items-center rounded-xl border border-[var(--border-strong)] bg-[var(--field)] overflow-hidden">
                    <span className="px-3 py-2 text-xs font-bold text-slate-600 bg-slate-100 border-r border-slate-200">
                      ₹
                    </span>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      max={Number(active.amount) > 0 ? active.amount : undefined}
                      value={active.collected}
                      onChange={(e) => setDraft({ ...active, collected: e.target.value })}
                      placeholder="Enter collection amount"
                      className="w-full px-3 py-1.5 text-sm bg-transparent outline-none"
                    />
                  </div>
                </label>

                <div>
                  <span className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Payment Mode
                  </span>
                  <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                    {PAYMENT_MODE_TILES.map((tile) => {
                      const isSelected = selectedTile === tile.id || (active.mode === tile.mode && selectedTile === tile.id);
                      const Icon = tile.Icon;
                      return (
                        <button
                          key={tile.id}
                          type="button"
                          onClick={() => {
                            setSelectedTile(tile.id);
                            setDraft({ ...active, mode: tile.mode });
                          }}
                          className={cn(
                            "flex shrink-0 flex-col items-center justify-center gap-1 rounded-xl border px-3 py-2 min-w-[72px] text-[11px] font-semibold cursor-pointer transition",
                            isSelected
                              ? "border-[var(--primary)] bg-[var(--accent)]/60 text-[var(--primary)] shadow-2xs"
                              : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                          )}
                        >
                          <Icon className="h-4 w-4" />
                          <span>{tile.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </AccordionSection>
            </div>
          )}

          <div className="border-t border-slate-200 px-5 py-3.5 flex gap-2">
            <button type="button" onClick={onClose} className="workspace-button flex-1">
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                if (!active) return;
                onSave(active);
                onClose();
              }}
              className="workspace-button primary flex-1"
            >
              Save Changes
            </button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
