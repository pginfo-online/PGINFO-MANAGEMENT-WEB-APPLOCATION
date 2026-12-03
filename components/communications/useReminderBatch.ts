"use client";

import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { api, ApiError, authStorage } from "@/lib/api/client";

type BatchInput = Parameters<typeof api.announcements.queueRentReminders>[0];

function storedRequest(key: string) {
  try {
    return sessionStorage.getItem(key) || undefined;
  } catch {
    return undefined;
  }
}

export function useReminderBatch() {
  const storageKey = `pginfo-reminders:${authStorage.getUser()?.id}:${authStorage.getOrgId()}`;
  const [requestId, setRequestId] = useState(() => storedRequest(storageKey));
  const [batch, setBatch] = useState<BatchInput>();
  const submit = useMutation({
    mutationFn: api.announcements.queueRentReminders,
    onSuccess(result) {
      setRequestId(result.requestId);
      try { sessionStorage.setItem(storageKey, result.requestId); } catch {}
    },
  });
  const status = useQuery({
    queryKey: ["reminder-batch", requestId],
    queryFn: ({ signal }) => api.announcements.reminderBatch(requestId!, signal),
    enabled: Boolean(requestId),
    refetchInterval: (query) => {
      const state = query.state.data?.state;
      const missing = query.state.error instanceof ApiError && [401, 403, 404].includes(query.state.error.status);
      return missing || state === "completed" || state === "failed" ? false : 2_500;
    },
  });
  const terminal = status.data?.state === "completed" || status.data?.state === "failed"
    || (status.error instanceof ApiError && status.error.status === 404);
  const active = Boolean(batch || requestId);

  function dismiss() {
    setBatch(undefined);
    setRequestId(undefined);
    submit.reset();
    try { sessionStorage.removeItem(storageKey); } catch {}
  }

  function start(input: Omit<BatchInput, "requestId" | "channel">) {
    if (active && !terminal) return;
    dismiss();
    const request = { ...input, requestId: crypto.randomUUID(), channel: "WHATSAPP" as const };
    setBatch(request);
    submit.mutate(request);
  }

  return { active, batch, requestId, submit, status, terminal, start, dismiss };
}
