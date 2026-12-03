"use client";

import { X } from "lucide-react";
import { useReminderBatch } from "./useReminderBatch";

export default function ReminderBatchStatus({
  tracker,
}: {
  tracker: ReturnType<typeof useReminderBatch>;
}) {
  const { active, batch, requestId, submit, status, terminal, dismiss } = tracker;
  if (!active) return null;
  const result = status.data?.result;
  const unconfirmed = result?.whatsappUnconfirmed ?? 0;

  return (
    <section className="workspace-card flex flex-wrap items-center justify-between gap-3 p-4 text-sm" aria-label="Reminder batch status">
      <div role="status">
        {submit.isPending && "Queuing reminders…"}
        {submit.error && submit.error.message}
        {requestId && !terminal && (status.error?.message ?? "Reminders are being processed.")}
        {result && `${result.whatsapp.accepted} accepted · ${result.whatsapp.failed - unconfirmed} failed · ${result.whatsapp.skipped} skipped`}
        {unconfirmed > 0 && ` · ${unconfirmed} unconfirmed`}
        {result?.whatsappError && <p className="auth-error mt-1">{result.whatsappError}</p>}
        {status.data?.state === "failed" && "Processing stopped. Check WhatsApp history before resending."}
        {terminal && status.error && "Batch status is unavailable. Check delivery history before resending."}
      </div>
      {submit.error && batch && <button className="workspace-button" onClick={() => submit.mutate(batch)}>Retry submission</button>}
      {status.error && <button className="workspace-button" onClick={() => void status.refetch()}>Check status</button>}
      {terminal && <button className="workspace-icon" aria-label="Dismiss batch status" onClick={dismiss}><X className="size-4" /></button>}
    </section>
  );
}
