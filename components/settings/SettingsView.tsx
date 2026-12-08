"use client";

import { useState } from "react";
import Link from "next/link";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
  Bell,
  Building2,
  CreditCard,
  FileText,
  Landmark,
  Search,
  ShieldCheck,
  Users,
  UtensilsCrossed,
} from "lucide-react";
import { authActions, authStorage, api } from "@/lib/api/client";
import { usePropertyStore } from "@/lib/store";
import AddPropertyModal from "../drawers/AddPropertyModal";
import { PageHeading, QueryError, Skeleton } from "../layout/WorkspaceUI";

export default function SettingsView() {
  const user = authStorage.getUser();
  const { selectedPropertyId, activePropertyName } = usePropertyStore();
  const [editProperty, setEditProperty] = useState(false);
  const [search, setSearch] = useState("");
  const organizations = useQuery({ queryKey: ["organizations"], queryFn: api.auth.listOrgs });
  const change = useMutation({ mutationFn: authActions.selectOrganization });
  const active = authStorage.getOrgId();
  const canManage = ["OWNER", "ADMIN", "MANAGER"].includes(user?.activeOrganizationRole ?? "");

  const cards = [
    {
      group: "Property Management & Financial",
      items: [
        {
          title: "Property Settings",
          desc: "Update address, contact details, rent due day, and amenities.",
          icon: Building2,
          action: selectedPropertyId && canManage ? () => setEditProperty(true) : undefined,
          href: !selectedPropertyId ? "/property" : undefined,
          cta: selectedPropertyId ? "Edit Property" : "Select Property",
        },
        {
          title: "Dues & Payment Settings",
          desc: "Configure reusable fixed and variable charge packages.",
          icon: CreditCard,
          href: "/money/dues-package",
          cta: "Manage Packages",
        },
        {
          title: "Bank & Settlement Accounts",
          desc: "Link Cashfree vendor payout accounts and check settlements.",
          icon: Landmark,
          href: "/money/banks",
          cta: "Open Banks",
        },
      ],
    },
    {
      group: "Tenant Management & Agreements",
      items: [
        {
          title: "Tenant Onboarding & KYC",
          desc: "Review pending KYC documents and onboarding forms.",
          icon: ShieldCheck,
          href: "/people/tenants?kyc=PENDING",
          cta: "Review KYC",
        },
        {
          title: "Team & Role Access",
          desc: "Manage staff permissions, managers, and workspace access.",
          icon: Users,
          href: "/people/team",
          cta: "Manage Team",
        },
        {
          title: "Agreement Templates",
          desc: "Preview and manage Leave & License agreement templates.",
          icon: FileText,
          href: "/people/tenants",
          cta: "View Tenants",
        },
      ],
    },
    {
      group: "Operations & Communication",
      items: [
        {
          title: "Food & Mess Schedule",
          desc: "Configure weekly breakfast, lunch, and dinner menus.",
          icon: UtensilsCrossed,
          href: "/property/food",
          cta: "Open Menu",
        },
        {
          title: "WhatsApp & Announcements",
          desc: "Send automated rent reminders and resident notices.",
          icon: Bell,
          href: "/whatsapp/tenants",
          cta: "Open WhatsApp",
        },
      ],
    },
  ];

  const q = search.trim().toLowerCase();
  const filteredGroups = cards
    .map((g) => ({
      ...g,
      items: g.items.filter(
        (i) => !q || i.title.toLowerCase().includes(q) || i.desc.toLowerCase().includes(q)
      ),
    }))
    .filter((g) => g.items.length > 0);

  return (
    <div className="space-y-6 pb-16">
      <PageHeading
        title="Settings"
        description={`Manage workspace, properties (${selectedPropertyId ? activePropertyName : "All"}), and account preferences.`}
        action={
          <label className="workspace-search max-w-xs">
            <Search className="h-4 w-4" />
            <input
              aria-label="Search settings"
              placeholder="Search settings..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </label>
        }
      />

      {/* Account & Workspaces Row */}
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <section className="workspace-card space-y-3 p-5">
          <h2 className="text-base font-bold text-slate-900">Account</h2>
          <p className="font-semibold text-slate-900">
            {[user?.firstName, user?.lastName].filter(Boolean).join(" ") || "Property Manager"}
          </p>
          <p className="break-all text-sm text-slate-600">
            {user?.email || (user?.mobile ? `+91 ${user.mobile}` : "")}
          </p>
          <button type="button" className="workspace-button" onClick={() => void authActions.logout()}>
            Sign out
          </button>
        </section>

        <section className="workspace-card space-y-3 p-5">
          <h2 className="text-base font-bold text-slate-900">Workspaces</h2>
          {organizations.isPending && <Skeleton count={2} />}
          {organizations.error && (
            <QueryError error={organizations.error} retry={() => void organizations.refetch()} />
          )}
          {organizations.data?.map((organization) => (
            <div className="flex flex-wrap items-center justify-between gap-3" key={organization.id}>
              <div>
                <p className="font-semibold text-slate-900">{organization.name}</p>
                <p className="text-xs text-slate-500">{organization.role}</p>
              </div>
              {active === organization.id ? (
                <span className="workspace-tag">Current workspace</span>
              ) : (
                <button
                  type="button"
                  className="workspace-button"
                  disabled={change.isPending}
                  onClick={() => change.mutate(organization.id)}
                >
                  Switch
                </button>
              )}
            </div>
          ))}
          {change.error && (
            <p role="alert" className="text-sm text-rose-700">
              {change.error.message}
            </p>
          )}
        </section>
      </div>

      {/* Categorized Settings Cards */}
      {filteredGroups.map((group) => (
        <section key={group.group} className="space-y-3">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            {group.group}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {group.items.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="workspace-card flex flex-col justify-between gap-4 p-5"
                >
                  <div className="flex items-start gap-3">
                    <span className="workspace-icon-tile shrink-0">
                      <Icon className="h-5 w-5" />
                    </span>
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">{item.title}</h3>
                      <p className="mt-1 text-xs text-slate-600">{item.desc}</p>
                    </div>
                  </div>
                  {item.action ? (
                    <button type="button" onClick={item.action} className="workspace-button w-full">
                      {item.cta}
                    </button>
                  ) : item.href ? (
                    <Link href={item.href} className="workspace-button w-full">
                      {item.cta}
                    </Link>
                  ) : null}
                </div>
              );
            })}
          </div>
        </section>
      ))}

      {editProperty && selectedPropertyId && (
        <AddPropertyModal editId={selectedPropertyId} onClose={() => setEditProperty(false)} />
      )}
    </div>
  );
}
