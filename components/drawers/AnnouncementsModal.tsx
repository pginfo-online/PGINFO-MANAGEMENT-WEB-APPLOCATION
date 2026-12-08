"use client";

import React, { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Loader2, Megaphone, Send, Sparkles, X } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api/client";
import { usePropertyStore, useUiStore } from "@/lib/store";
import { cn, formatDateTime } from "@/lib/utils";
import { Skeleton } from "../layout/WorkspaceUI";

const CATEGORIES = ["All", "Festival", "Joining", "Payments", "Notice", "Updates", "Food"] as const;
type Category = (typeof CATEGORIES)[number];

const PRESET_TEMPLATES: {
  id: string;
  title: string;
  category: Exclude<Category, "All">;
  body: string;
}[] = [
  {
    id: "rent-due",
    title: "Monthly Rent Reminder",
    category: "Payments",
    body: "Dear Tenant, your monthly rent invoice is now due. Please pay via UPI / AutoPay at the earliest to avoid late charges. Thank you!",
  },
  {
    id: "water-tank",
    title: "Water Tank Cleaning Notice",
    category: "Notice",
    body: "Please note: overhead water tank cleaning will take place tomorrow between 10:00 AM and 1:00 PM. Water supply will be temporarily interrupted.",
  },
  {
    id: "food-menu",
    title: "Updated Weekly Mess Menu",
    category: "Food",
    body: "We have refreshed this week's breakfast, lunch, and dinner menu! Check the tenant portal for the updated schedule.",
  },
  {
    id: "kyc-update",
    title: "Complete KYC & Agreement",
    category: "Joining",
    body: "Welcome! Please upload your Govt ID proof and sign your rental agreement to complete your onboarding verification.",
  },
  {
    id: "festive-wishes",
    title: "Festive Wishes & Celebration",
    category: "Festival",
    body: "Wishing all our residents and families joy, peace, and prosperity! Join us in the common lounge this evening for festive snacks.",
  },
  {
    id: "wifi-maintenance",
    title: "Wi-Fi & Power Backup Maintenance",
    category: "Updates",
    body: "Scheduled router and DG maintenance will happen today at 3:00 PM for 20 minutes. Thank you for your cooperation.",
  },
];

export default function AnnouncementsModal() {
  const { isAnnouncementsOpen, setAnnouncementsOpen } = useUiStore();
  const { selectedPropertyId } = usePropertyStore();
  const queryClient = useQueryClient();

  const [tab, setTab] = useState<"Templates" | "Sent Messages" | "Compose">("Templates");
  const [category, setCategory] = useState<Category>("All");
  const [title, setTitle] = useState("Water supply maintenance notice");
  const [body, setBody] = useState(
    "Please note: overhead water tank cleaning will take place tomorrow between 10 AM and 1 PM. Water supply will be interrupted."
  );
  const [scope, setScope] = useState<"PROPERTY" | "ORGANIZATION">(
    selectedPropertyId ? "PROPERTY" : "ORGANIZATION"
  );

  const sentQuery = useQuery({
    queryKey: ["announcements"],
    queryFn: api.announcements.list,
    enabled: isAnnouncementsOpen && tab === "Sent Messages",
  });

  const sendMutation = useMutation({
    mutationFn: async (payload: { title: string; body: string }) => {
      const targetScope = selectedPropertyId && scope === "PROPERTY" ? "PROPERTY" : "ORGANIZATION";
      const draft = await api.announcements.create({
        title: payload.title,
        body: payload.body,
        scope: targetScope,
        propertyId: targetScope === "PROPERTY" ? selectedPropertyId || undefined : undefined,
      });
      return api.announcements.send(draft.id);
    },
    onSuccess: (res: any) => {
      const stats = res?.deliveryStats;
      if (stats && stats.sentCount === 0 && stats.failedCount > 0) {
        toast.error(stats.lastWhatsappError || `Failed to send WhatsApp to ${stats.failedCount} resident(s)`);
      } else if (stats) {
        toast.success(`Announcement sent: ${stats.sentCount} accepted${stats.failedCount ? `, ${stats.failedCount} failed` : ""}`);
      } else {
        toast.success("Announcement broadcast sent to residents!");
      }
      void queryClient.invalidateQueries({ queryKey: ["announcements"] });
      setTab("Sent Messages");
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to send announcement");
    },
  });

  const filteredTemplates = PRESET_TEMPLATES.filter(
    (t) => category === "All" || t.category === category
  );

  if (!isAnnouncementsOpen) return null;

  return (
    <Dialog.Root open={isAnnouncementsOpen} onOpenChange={setAnnouncementsOpen}>
      <Dialog.Portal>
        <Dialog.Overlay className="workspace-overlay" />
        <Dialog.Content className="workspace-drawer fixed top-0 right-0 bottom-0 z-70 flex w-full sm:w-[480px] flex-col border-l border-slate-200 bg-white shadow-2xl outline-none">
          <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
            <div className="flex items-center gap-2.5">
              <Dialog.Close
                aria-label="Back"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
              </Dialog.Close>
              <div>
                <Dialog.Title className="text-base font-bold text-slate-900">
                  Announcements
                </Dialog.Title>
                <Dialog.Description className="text-xs text-slate-500">
                  Manage your property communications
                </Dialog.Description>
              </div>
            </div>
            <Dialog.Close className="workspace-icon" aria-label="Close announcements">
              <X className="h-4 w-4" />
            </Dialog.Close>
          </div>

          {/* Tabs */}
          <div className="flex items-center justify-between gap-2 border-b border-slate-200 px-5 py-2.5 bg-slate-50/70">
            <div className="inline-flex rounded-xl bg-slate-100 p-1">
              {(["Templates", "Sent Messages", "Compose"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTab(t)}
                  className={cn(
                    "rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer",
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
              onClick={() => setTab("Compose")}
              className="text-xs font-bold text-[var(--primary)] hover:underline cursor-pointer"
            >
              + New Message
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
            {tab === "Templates" && (
              <>
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
                  {CATEGORIES.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setCategory(c)}
                      className={cn(
                        "shrink-0 rounded-full px-3 py-1 text-xs font-semibold transition cursor-pointer",
                        category === c
                          ? "bg-[var(--primary)] text-white"
                          : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                      )}
                    >
                      {c}
                    </button>
                  ))}
                </div>

                <div className="space-y-3">
                  {filteredTemplates.map((tpl) => (
                    <div
                      key={tpl.id}
                      className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--accent)] text-[var(--accent-foreground)] text-xs font-bold">
                            {tpl.title[0]}
                          </span>
                          <div>
                            <h3 className="text-sm font-bold text-slate-900">{tpl.title}</h3>
                            <span className="text-[11px] font-medium text-slate-500">
                              {tpl.category}
                            </span>
                          </div>
                        </div>
                        <button
                          type="button"
                          disabled={sendMutation.isPending}
                          onClick={() => sendMutation.mutate({ title: tpl.title, body: tpl.body })}
                          className="inline-flex items-center gap-1 rounded-xl bg-[var(--primary)] px-3 py-1.5 text-xs font-semibold text-white hover:opacity-90 transition cursor-pointer shrink-0"
                        >
                          <Send className="h-3 w-3" /> Send Now
                        </button>
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed">{tpl.body}</p>
                      <button
                        type="button"
                        onClick={() => {
                          setTitle(tpl.title);
                          setBody(tpl.body);
                          setTab("Compose");
                        }}
                        className="text-[11px] font-semibold text-[var(--primary)] hover:underline cursor-pointer"
                      >
                        Customize before sending →
                      </button>
                    </div>
                  ))}
                </div>
              </>
            )}

            {tab === "Compose" && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!title.trim() || !body.trim()) {
                    toast.error("Enter both title and message");
                    return;
                  }
                  sendMutation.mutate({ title, body });
                }}
                className="space-y-4"
              >
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Broadcast Scope
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      disabled={!selectedPropertyId}
                      onClick={() => setScope("PROPERTY")}
                      className={cn(
                        "rounded-xl border py-2 text-xs font-semibold transition cursor-pointer disabled:opacity-50",
                        scope === "PROPERTY" && selectedPropertyId
                          ? "border-[var(--primary)] bg-[var(--accent)] text-[var(--accent-foreground)]"
                          : "border-slate-200 text-slate-600"
                      )}
                    >
                      Current Property
                    </button>
                    <button
                      type="button"
                      onClick={() => setScope("ORGANIZATION")}
                      className={cn(
                        "rounded-xl border py-2 text-xs font-semibold transition cursor-pointer",
                        scope === "ORGANIZATION" || !selectedPropertyId
                          ? "border-[var(--primary)] bg-[var(--accent)] text-[var(--accent-foreground)]"
                          : "border-slate-200 text-slate-600"
                      )}
                    >
                      All Properties
                    </button>
                  </div>
                </div>

                <label className="block text-xs font-semibold text-slate-700">
                  Subject / Title
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-[var(--field)] px-3 py-2 text-sm font-semibold outline-none focus:border-[var(--primary)]"
                  />
                </label>

                <label className="block text-xs font-semibold text-slate-700">
                  Message
                  <textarea
                    rows={5}
                    required
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-[var(--field)] px-3 py-2 text-sm outline-none focus:border-[var(--primary)]"
                  />
                </label>

                <button
                  type="submit"
                  disabled={sendMutation.isPending}
                  className="workspace-button primary w-full"
                >
                  {sendMutation.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Megaphone className="h-4 w-4" />
                  )}
                  <span>Send Broadcast</span>
                </button>
              </form>
            )}

            {tab === "Sent Messages" && (
              <div className="space-y-3">
                {sentQuery.isPending && <Skeleton count={3} />}
                {sentQuery.isSuccess && (sentQuery.data?.length ?? 0) === 0 && (
                  <div className="rounded-2xl border border-dashed border-slate-200 p-8 text-center">
                    <Sparkles className="mx-auto h-6 w-6 text-[var(--primary)]" />
                    <p className="mt-2 text-sm font-bold text-slate-800">No announcements sent yet</p>
                    <p className="mt-1 text-xs text-slate-500">
                      Pick a template or compose a custom notice for your residents.
                    </p>
                  </div>
                )}
                {(sentQuery.data ?? []).map((item: any) => (
                  <div key={item.id} className="rounded-2xl border border-slate-200 p-4 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="text-sm font-bold text-slate-900">{item.title}</h4>
                      <span className="workspace-tag">{item.status}</span>
                    </div>
                    <p className="text-xs text-slate-600">{item.body}</p>
                    <p className="text-[11px] text-slate-400">
                      {formatDateTime(item.sentAt || item.createdAt)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
