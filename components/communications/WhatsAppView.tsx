"use client";

import { Send } from "lucide-react";
import { authStorage } from "@/lib/api/client";
import { usePropertyStore } from "@/lib/store";
import { PageHeading } from "../layout/WorkspaceUI";
import ReminderBatchStatus from "./ReminderBatchStatus";
import { useReminderBatch } from "./useReminderBatch";

export default function WhatsAppView() {
  const { selectedPropertyId, activePropertyName } = usePropertyStore();
  const tracker = useReminderBatch();
  const canRemind = ["OWNER", "ADMIN", "MANAGER"].includes(authStorage.getUser()?.activeOrganizationRole ?? "");
  return (
    <>
      <PageHeading title="WhatsApp" description="Send rent reminders to eligible tenants." />
      <section className="workspace-card max-w-xl space-y-4 p-5">
        <h2 className="font-semibold">Rent reminders</h2>
        <p className="text-sm text-slate-600">{activePropertyName}</p>
        {canRemind && <button className="workspace-button primary" disabled={tracker.active && !tracker.terminal} onClick={() => {
          if (confirm(`Send rent reminders for ${activePropertyName}?`)) tracker.start({ propertyId: selectedPropertyId ?? undefined });
        }}><Send className="size-4" /> Send reminders</button>}
        <ReminderBatchStatus tracker={tracker} />
      </section>
    </>
  );
}
