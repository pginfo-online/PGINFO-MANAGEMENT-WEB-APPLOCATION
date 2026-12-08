"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { BedDouble, Building2, ExternalLink, Globe, MapPin } from "lucide-react";
import { api } from "@/lib/api/client";
import { usePropertyStore } from "@/lib/store";
import { PageHeading, QueryError, Skeleton } from "../layout/WorkspaceUI";

export default function ListingsView() {
  const { setSelectedPropertyId } = usePropertyStore();
  const properties = useQuery({
    queryKey: ["properties", "listings-view"],
    queryFn: () => api.properties.list({ limit: 50 }),
  });

  const rows = properties.data?.data ?? [];

  return (
    <div className="space-y-5 pb-14">
      <PageHeading
        title="Listings Overview"
        description="Manage public property websites, room visibility, and published inventory."
        action={
          <Link href="/property/rooms" className="workspace-button primary">
            <BedDouble className="h-4 w-4" /> Manage Room Inventory
          </Link>
        }
      />

      {properties.isPending && <Skeleton layout="cards" count={4} />}
      {properties.error && (
        <QueryError error={properties.error} retry={() => void properties.refetch()} />
      )}

      {properties.isSuccess && rows.length === 0 && (
        <div className="workspace-card p-8 text-center text-sm text-slate-600">
          No properties available for listing yet.
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {rows.map((prop: any) => (
          <article
            key={prop.id}
            className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs flex flex-col justify-between space-y-4"
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <span className="workspace-icon-tile">
                    <Globe className="h-5 w-5" />
                  </span>
                  <div>
                    <h2 className="text-base font-bold text-slate-900">{prop.name}</h2>
                    <p className="flex items-center gap-1 text-xs text-slate-500">
                      <MapPin className="h-3 w-3" /> {prop.city}, {prop.state}
                    </p>
                  </div>
                </div>
                <span className="workspace-tag">{prop.type?.replaceAll("_", " ")}</span>
              </div>

              <div className="grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-3 text-center text-xs">
                <div>
                  <span className="text-slate-500 block">Rooms</span>
                  <strong className="text-slate-900 font-bold">{prop.roomCount ?? 0}</strong>
                </div>
                <div>
                  <span className="text-slate-500 block">Beds</span>
                  <strong className="text-slate-900 font-bold">{prop.totalBeds ?? 0}</strong>
                </div>
                <div>
                  <span className="text-slate-500 block">Vacant</span>
                  <strong className="text-emerald-700 font-bold">
                    {Math.max(0, (prop.totalBeds ?? 0) - (prop.occupiedBeds ?? 0))}
                  </strong>
                </div>
              </div>

              {!!prop.amenities?.length && (
                <div className="flex flex-wrap gap-1.5">
                  {prop.amenities.slice(0, 4).map((a: string) => (
                    <span key={a} className="workspace-tag">{a}</span>
                  ))}
                </div>
              )}
            </div>

            <div className="flex gap-2 pt-2 border-t border-slate-100">
              <Link
                href="/property/rooms"
                onClick={() => setSelectedPropertyId(prop.id, prop.name)}
                className="workspace-button primary flex-1 !min-h-9 text-xs"
              >
                <Building2 className="h-3.5 w-3.5" /> Configure Rooms
              </Link>
              <Link
                href="/settings"
                onClick={() => setSelectedPropertyId(prop.id, prop.name)}
                className="workspace-button !min-h-9 text-xs"
              >
                <ExternalLink className="h-3.5 w-3.5" /> Details
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
