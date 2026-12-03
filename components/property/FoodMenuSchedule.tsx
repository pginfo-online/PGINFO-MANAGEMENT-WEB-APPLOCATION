"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { UtensilsCrossed } from "lucide-react";
import { api, ApiError, authStorage, type MealSchedule } from "@/lib/api/client";
import { usePropertyStore, useUiStore } from "@/lib/store";
import { PageHeading, QueryError, Skeleton } from "../layout/WorkspaceUI";

const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const meals = [["breakfast", "Breakfast"], ["lunch", "Lunch"], ["dinner", "Dinner"]] as const;

function PropertyMenu({ propertyId }: { propertyId: string }) {
  const client = useQueryClient();
  const key = ["properties", propertyId, "meal-schedule"] as const;
  const [draft, setDraft] = useState<MealSchedule>();
  const canEdit = ["OWNER", "ADMIN", "MANAGER"].includes(authStorage.getUser()?.activeOrganizationRole ?? "");
  const query = useQuery({
    queryKey: key,
    queryFn: ({ signal }) => api.properties.mealSchedule(propertyId, signal),
  });
  const save = useMutation({
    mutationFn: (schedule: MealSchedule) => api.properties.saveMealSchedule(propertyId, schedule),
    onSuccess(schedule) {
      client.setQueryData(key, schedule);
      setDraft(undefined);
    },
  });

  if (query.isPending) return <Skeleton layout="cards" count={4} />;
  if (query.error) return <QueryError error={query.error} retry={() => void query.refetch()} />;

  const schedule = draft ?? query.data;
  const conflict = save.error instanceof ApiError && save.error.status === 409;
  return (
    <form className="workspace-form workspace-card p-5" onSubmit={(event) => {
      event.preventDefault();
      if (draft && !save.isPending && !conflict) save.mutate(draft);
    }}>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="workspace-icon-tile"><UtensilsCrossed aria-hidden="true" size={18} /></span>
          <h2 className="font-semibold">Weekly menu</h2>
        </div>
        {canEdit && (draft ? <div className="flex gap-2">
          <button type="button" className="workspace-button" disabled={save.isPending} onClick={() => { setDraft(undefined); save.reset(); }}>Cancel</button>
          <button className="workspace-button primary" disabled={save.isPending || conflict}>{save.isPending ? "Saving…" : "Save menu"}</button>
        </div> : <button type="button" className="workspace-button" onClick={() => setDraft(query.data)}>Edit menu</button>)}
      </div>
      {save.error && <div className="mb-4 flex flex-wrap items-center gap-3" role="alert">
        <p className="auth-error">{save.error.message}</p>
        {conflict && <button type="button" className="workspace-button" onClick={async () => {
          const latest = await query.refetch();
          if (latest.isSuccess) { setDraft(undefined); save.reset(); }
        }}>Load latest menu</button>}
      </div>}
      <div className="grid gap-3 lg:grid-cols-2 xl:grid-cols-3">
        {schedule.days.map((day, index) => (
          <fieldset key={days[index]} disabled={save.isPending} className="min-w-0 space-y-2 rounded-xl border border-slate-200 p-3">
            <legend className="px-1 font-semibold">{days[index]}</legend>
            {meals.map(([meal, label]) => (
              <label key={meal}>{label}{draft
                ? <input maxLength={240} value={day[meal]} onChange={(event) => {
                    const value = event.target.value;
                    setDraft((old) => old && ({
                      ...old, days: old.days.map((entry, position) => position === index ? { ...entry, [meal]: value } : entry),
                    }));
                  }} />
                : <span className="break-words font-normal text-slate-900">{day[meal] || "—"}</span>}
              </label>
            ))}
          </fieldset>
        ))}
      </div>
    </form>
  );
}

export default function FoodMenuSchedule() {
  const propertyId = usePropertyStore((state) => state.selectedPropertyId);
  const chooseProperty = useUiStore((state) => state.setPropertySelectorOpen);
  return <>
    <PageHeading title="Food menu" description="Plan breakfast, lunch and dinner for the selected property." />
    {propertyId ? <PropertyMenu key={propertyId} propertyId={propertyId} />
      : <button className="workspace-button primary" onClick={() => chooseProperty(true)}>Select a property</button>}
  </>;
}
