"use client";

import { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMutation, useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Building2, CalendarDays, CheckCircle2, DoorOpen, Loader2, MapPin, Phone, Sparkles, UserCheck } from "lucide-react";
import { api } from "@/lib/api/client";
import { compareFloors, compareNatural } from "@/lib/sorting";
import { formatINR } from "@/lib/utils";
import { EASE_SMOOTH } from "@/components/motion/MotionPrimitives";

const TENANT_TYPES = [
  { value: "STUDENT", label: "Student" },
  { value: "PROFESSIONAL", label: "Working Professional" },
  { value: "BACHELOR", label: "Bachelor" },
  { value: "FAMILY", label: "Family" },
  { value: "COUPLE", label: "Couple" },
  { value: "OTHER", label: "Other" },
] as const;

function JoinPropertyContent() {
  const params = useSearchParams();
  const propertyId = params.get("propertyId") ?? "";
  const roomIdParam = params.get("roomId") ?? "";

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

  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [tenantType, setTenantType] = useState("PROFESSIONAL");
  const [moveInDate, setMoveInDate] = useState(todayIst);
  const [selectedRoomId, setSelectedRoomId] = useState(roomIdParam);
  const [notes, setNotes] = useState("");
  const [formError, setFormError] = useState("");

  const contextQuery = useQuery({
    queryKey: ["public", "join", propertyId, roomIdParam],
    queryFn: ({ signal }) => api.publicJoin.context(propertyId, roomIdParam || undefined, signal),
    enabled: Boolean(propertyId),
  });

  const sortedRooms = useMemo(() => {
    const rooms = contextQuery.data?.availableRooms ?? [];
    return [...rooms].sort((a, b) => {
      const f = compareFloors(a.floor, b.floor);
      return f !== 0 ? f : compareNatural(a.roomNumber, b.roomNumber);
    });
  }, [contextQuery.data?.availableRooms]);

  const submitMutation = useMutation({
    mutationFn: api.publicJoin.submit,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    const cleanPhone = mobile.replace(/\D/g, "").slice(-10);
    if (name.trim().length < 2) {
      setFormError("Please enter your full name.");
      return;
    }
    if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      setFormError("Please enter a valid 10-digit Indian mobile number.");
      return;
    }
    submitMutation.mutate({
      propertyId,
      roomId: selectedRoomId || roomIdParam || undefined,
      name: name.trim(),
      mobile: cleanPhone,
      email: email.trim() || undefined,
      tenantType,
      moveInDate: moveInDate || undefined,
      notes: notes.trim() || undefined,
    });
  };

  if (!propertyId) {
    return (
      <div className="min-h-screen bg-[var(--background)] px-4 py-12 flex items-center justify-center">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-lg">
          <Building2 className="mx-auto h-10 w-10 text-[var(--primary)]" />
          <h1 className="mt-4 text-xl font-bold text-slate-900">Scan Property QR Code</h1>
          <p className="mt-2 text-sm text-slate-600">
            This joining link is missing a property identifier. Ask your PG or hostel manager to share a fresh QR code from PgInfo.
          </p>
          <Link href="/" className="workspace-button primary mt-6 inline-flex">
            Go to PgInfo Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--background)]">
      {/* Branded Plum Hero Header */}
      <header className="app-header px-4 py-6 text-white shadow-md">
        <div className="mx-auto max-w-2xl flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 backdrop-blur-sm border border-white/20">
              <Building2 className="h-5 w-5 text-white" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-white/75">
                PgInfo Self Onboarding
              </p>
              <h1 className="text-lg sm:text-xl font-bold leading-tight">
                {contextQuery.data?.property.name ?? "Loading property..."}
              </h1>
            </div>
          </div>
          <span className="rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wide">
            pginfo.in
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 py-6 sm:py-8">
        {contextQuery.isPending && (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
            <Loader2 className="mx-auto h-6 w-6 animate-spin text-[var(--primary)]" />
            <p className="mt-3 text-sm text-slate-600">Fetching property onboarding details…</p>
          </div>
        )}

        {contextQuery.error && (
          <div className="rounded-2xl border border-rose-200 bg-white p-8 text-center shadow-sm">
            <p className="text-base font-bold text-slate-900">Property link unavailable</p>
            <p className="mt-1 text-sm text-slate-600">{contextQuery.error.message}</p>
          </div>
        )}

        {contextQuery.isSuccess && submitMutation.isSuccess && (
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.3, ease: EASE_SMOOTH }}
            className="rounded-2xl border border-emerald-200 bg-white p-6 sm:p-8 text-center shadow-md space-y-4"
          >
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <h2 className="text-xl font-bold text-slate-900">Details Submitted Successfully!</h2>
            <p className="text-sm text-slate-600 max-w-md mx-auto">
              Thank you, <strong>{name}</strong>. Your onboarding request for{" "}
              <strong>{submitMutation.data.propertyName}</strong>
              {submitMutation.data.roomNumber ? ` (Room ${submitMutation.data.roomNumber})` : ""} has been sent to the property manager.
            </p>
            <div className="inline-flex items-center gap-2 rounded-xl bg-[var(--secondary)] px-4 py-2 text-xs font-semibold text-[var(--primary)]">
              <UserCheck className="h-4 w-4" />
              <span>Reference ID: {submitMutation.data.id.slice(0, 8).toUpperCase()}</span>
            </div>
          </motion.div>
        )}

        {contextQuery.isSuccess && !submitMutation.isSuccess && (
          <motion.form
            onSubmit={handleSubmit}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: EASE_SMOOTH }}
            className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden"
          >
            {/* Property Summary Strip */}
            <div className="border-b border-slate-100 bg-[var(--secondary)]/50 px-5 py-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-start gap-2.5 text-xs text-slate-600">
                <MapPin className="h-4 w-4 shrink-0 text-[var(--primary)] mt-0.5" />
                <span>{contextQuery.data.property.address || "Verified Property on PgInfo"}</span>
              </div>
              {contextQuery.data.selectedRoom && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--primary)] px-3 py-1 text-xs font-bold text-white">
                  <DoorOpen className="h-3.5 w-3.5" />
                  Room {contextQuery.data.selectedRoom.roomNumber} ·{" "}
                  {formatINR(contextQuery.data.selectedRoom.rentAmount)}/mo
                </span>
              )}
            </div>

            <div className="p-5 sm:p-6 space-y-4">
              <div>
                <h2 className="text-base font-bold text-slate-900">Complete Your Joining Form</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Share your basic details so your manager can finalize your bed allocation and agreement.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-xs font-semibold text-slate-700">
                  Full Name *
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your full name"
                    className="workspace-input mt-1.5"
                  />
                </label>

                <label className="block text-xs font-semibold text-slate-700">
                  Mobile Number *
                  <div className="mt-1.5 flex items-center rounded-xl border border-[var(--border-strong)] bg-[var(--field)] overflow-hidden focus-within:border-[var(--primary)]">
                    <span className="px-3 py-2 text-xs font-bold text-slate-600 bg-slate-100 border-r border-slate-200">
                      +91
                    </span>
                    <input
                      required
                      type="tel"
                      maxLength={10}
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value.replace(/\D/g, "").slice(0, 10))}
                      placeholder="10-digit mobile"
                      className="w-full px-3 py-2 text-sm bg-transparent outline-none"
                    />
                  </div>
                </label>

                <label className="block text-xs font-semibold text-slate-700">
                  Email (optional)
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="workspace-input mt-1.5"
                  />
                </label>

                <label className="block text-xs font-semibold text-slate-700">
                  Tenant Type
                  <select
                    value={tenantType}
                    onChange={(e) => setTenantType(e.target.value)}
                    className="workspace-input mt-1.5"
                  >
                    {TENANT_TYPES.map((t) => (
                      <option key={t.value} value={t.value}>{t.label}</option>
                    ))}
                  </select>
                </label>

                <label className="block text-xs font-semibold text-slate-700">
                  Preferred Move-in Date
                  <div className="relative mt-1.5">
                    <input
                      type="date"
                      value={moveInDate}
                      min={todayIst}
                      onChange={(e) => setMoveInDate(e.target.value)}
                      className="workspace-input"
                    />
                  </div>
                </label>

                {!contextQuery.data.selectedRoom && sortedRooms.length > 0 && (
                  <label className="block text-xs font-semibold text-slate-700">
                    Preferred Room (optional)
                    <select
                      value={selectedRoomId}
                      onChange={(e) => setSelectedRoomId(e.target.value)}
                      className="workspace-input mt-1.5"
                    >
                      <option value="">Any available room</option>
                      {sortedRooms.map((r) => (
                        <option key={r.id} value={r.id}>
                          Room {r.roomNumber} (Floor {r.floor}) · {formatINR(r.rentAmount)}/mo
                        </option>
                      ))}
                    </select>
                  </label>
                )}
              </div>

              <label className="block text-xs font-semibold text-slate-700">
                Additional Notes (optional)
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Any sharing preference, food preference, or move-in timing…"
                  className="workspace-input mt-1.5 !min-h-[72px] py-2"
                />
              </label>

              {(formError || submitMutation.error) && (
                <p role="alert" className="rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
                  {formError || submitMutation.error?.message}
                </p>
              )}

              <button
                type="submit"
                disabled={submitMutation.isPending}
                className="workspace-button primary w-full !min-h-11 text-sm font-bold shadow-md"
              >
                {submitMutation.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Submitting…
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" /> Submit Joining Details
                  </>
                )}
              </button>

              <p className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
                <CalendarDays className="h-3.5 w-3.5" />
                <span>Powered by PgInfo · Instant Property Onboarding</span>
              </p>
            </div>
          </motion.form>
        )}
      </main>
    </div>
  );
}

export default function PublicJoinPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[var(--background)] flex items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-[var(--primary)]" />
        </div>
      }
    >
      <JoinPropertyContent />
    </Suspense>
  );
}
