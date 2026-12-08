"use client";

import { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { MessageSquare, Plus, Send, Star, ThumbsUp, X } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api/client";
import { usePropertyStore } from "@/lib/store";
import { cn, formatDate } from "@/lib/utils";
import { PageHeading, QueryError, Skeleton } from "../layout/WorkspaceUI";

const TABS = ["Overview", "Surveys", "Responses", "Insights"] as const;
type Tab = (typeof TABS)[number];

export default function ReviewsView() {
  const { selectedPropertyId } = usePropertyStore();
  const propertyId = selectedPropertyId ?? undefined;
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<Tab>("Overview");
  const [createOpen, setCreateOpen] = useState(false);
  const [title, setTitle] = useState("Monthly Stay Feedback");
  const [question, setQuestion] = useState("How satisfied are you with room cleanliness and food quality?");

  const insights = useQuery({
    queryKey: ["reviews", "insights", propertyId],
    queryFn: () => api.reviews.insights(propertyId),
  });
  const surveys = useQuery({
    queryKey: ["reviews", "surveys", propertyId],
    queryFn: () => api.reviews.surveys(propertyId),
  });
  const responses = useQuery({
    queryKey: ["reviews", "responses", propertyId],
    queryFn: () => api.reviews.responses(propertyId),
  });

  const createSurvey = useMutation({
    mutationFn: () =>
      api.reviews.createSurvey({
        title,
        propertyId,
        questions: [{ text: question, type: "RATING" }],
      }),
    onSuccess() {
      toast.success("Survey created");
      void queryClient.invalidateQueries({ queryKey: ["reviews"] });
      setCreateOpen(false);
    },
    onError(err: any) {
      toast.error(err.message || "Could not create survey");
    },
  });

  const sendSurvey = useMutation({
    mutationFn: (id: string) => api.reviews.sendSurvey(id, { channel: "WHATSAPP", propertyId }),
    onSuccess() {
      toast.success("Survey sent to residents");
    },
    onError(err: any) {
      toast.error(err.message || "Could not send survey");
    },
  });

  const surveyList = Array.isArray(surveys.data) ? surveys.data : surveys.data?.data ?? [];
  const responseList = Array.isArray(responses.data) ? responses.data : responses.data?.data ?? [];
  const ins = insights.data;

  return (
    <div className="space-y-5 pb-14">
      <PageHeading
        title="Reviews Overview"
        description="Collect resident feedback, track CSAT/NPS scores, and send pulse surveys."
        action={
          <button type="button" onClick={() => setCreateOpen(true)} className="workspace-button primary">
            <Plus className="h-4 w-4" /> Create Survey
          </button>
        }
      />

      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar rounded-2xl border border-slate-200/90 bg-white p-1.5 shadow-2xs">
        {TABS.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={cn(
              "shrink-0 rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold transition cursor-pointer",
              tab === t
                ? "bg-[var(--primary)] text-white shadow-xs"
                : "text-slate-600 hover:bg-[var(--secondary)] hover:text-slate-900"
            )}
          >
            {t}
          </button>
        ))}
      </div>

      {insights.isPending && <Skeleton layout="metrics" />}
      {insights.error && <QueryError error={insights.error} retry={() => void insights.refetch()} />}

      {(tab === "Overview" || tab === "Insights") && ins && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            { label: "Average Rating", val: `${ins.averageRating ?? 0} / 5`, icon: Star },
            { label: "NPS Score", val: String(ins.nps ?? 0), icon: ThumbsUp },
            { label: "Total Responses", val: String(ins.totalResponses ?? responseList.length), icon: MessageSquare },
            { label: "Active Surveys", val: String(surveyList.length), icon: Send },
          ].map((m) => {
            const Icon = m.icon;
            return (
              <div key={m.label} className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-500">{m.label}</span>
                  <Icon className="h-4 w-4 text-[var(--primary)]" />
                </div>
                <strong className="mt-2 block text-2xl font-bold text-slate-900 tabular-nums">
                  {m.val}
                </strong>
              </div>
            );
          })}
        </div>
      )}

      {(tab === "Overview" || tab === "Surveys") && (
        <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs space-y-4">
          <h2 className="text-base font-bold text-slate-900">Feedback Surveys</h2>
          {surveys.isPending && <Skeleton count={3} />}
          {surveyList.length === 0 ? (
            <p className="text-sm text-slate-500">No surveys created yet.</p>
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {surveyList.map((s: any) => (
                <div key={s.id} className="rounded-2xl border border-slate-200 p-4 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-slate-900">{s.title}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{s.category || "General Feedback"}</p>
                  </div>
                  <button
                    type="button"
                    disabled={sendSurvey.isPending}
                    onClick={() => sendSurvey.mutate(s.id)}
                    className="workspace-button !min-h-8 text-xs"
                  >
                    <Send className="h-3.5 w-3.5" /> Send
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {tab === "Responses" && (
        <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs space-y-4">
          <h2 className="text-base font-bold text-slate-900">Tenant Responses</h2>
          {responses.isPending && <Skeleton count={3} />}
          {responseList.length === 0 ? (
            <p className="text-sm text-slate-500">No responses submitted yet.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {responseList.map((r: any) => (
                <div key={r.id} className="py-3 flex items-center justify-between gap-3 text-sm">
                  <div>
                    <p className="font-bold text-slate-900">{r.residentName || "Resident"}</p>
                    <p className="text-xs text-slate-600 mt-0.5">{r.comment || "Submitted rating"}</p>
                  </div>
                  <div className="text-right">
                    <span className="font-bold text-[var(--primary)]">{r.rating ?? "—"} ★</span>
                    <p className="text-[11px] text-slate-400">{formatDate(r.createdAt)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      <Dialog.Root open={createOpen} onOpenChange={setCreateOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="workspace-overlay" />
          <Dialog.Content className="workspace-dialog !max-w-md">
            <div className="flex items-center justify-between">
              <Dialog.Title className="text-lg font-bold">Create Feedback Survey</Dialog.Title>
              <Dialog.Close className="workspace-icon" aria-label="Close"><X className="h-4 w-4" /></Dialog.Close>
            </div>
            <form
              className="workspace-form mt-4 space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                createSurvey.mutate();
              }}
            >
              <label>
                Survey Title
                <input required value={title} onChange={(e) => setTitle(e.target.value)} />
              </label>
              <label>
                Primary Question
                <textarea rows={3} required value={question} onChange={(e) => setQuestion(e.target.value)} />
              </label>
              <div className="flex justify-end gap-2">
                <Dialog.Close className="workspace-button">Cancel</Dialog.Close>
                <button type="submit" disabled={createSurvey.isPending} className="workspace-button primary">
                  {createSurvey.isPending ? "Creating…" : "Create Survey"}
                </button>
              </div>
            </form>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
