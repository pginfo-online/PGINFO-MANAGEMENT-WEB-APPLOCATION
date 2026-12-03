"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, authStorage, type MemberRole } from "@/lib/api/client";
import { QueryError, Skeleton } from "../layout/WorkspaceUI";

const roles: MemberRole[] = ["ADMIN", "MANAGER", "STAFF", "VIEWER"];

export default function OrganizationAccess() {
  const orgId = authStorage.getOrgId();
  const user = authStorage.getUser();
  const canManage =
    user?.activeOrganizationRole === "OWNER" || user?.activeOrganizationRole === "ADMIN";
  const client = useQueryClient();
  const key = ["organizations", orgId, "members"] as const;
  const members = useQuery({
    queryKey: key,
    enabled: !!orgId,
    queryFn: ({ signal }) => api.members.list(orgId!, signal),
  });
  const update = useMutation({
    mutationFn: (
      change: { mobile: string; role: MemberRole } | { id: string; role?: MemberRole },
    ) => {
      if ("mobile" in change) return api.members.add(orgId!, change.mobile, change.role);
      if (change.role) return api.members.update(orgId!, change.id, change.role);
      return api.members.remove(orgId!, change.id);
    },
    onSuccess: () => client.invalidateQueries({ queryKey: key }),
  });

  if (!orgId) return null;

  return (
    <section className="workspace-card mb-6 space-y-4 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold">Organization access</h2>
        {members.data && (
          <span className="text-xs font-medium text-slate-500">
            {members.data.length} {members.data.length === 1 ? "member" : "members"}
          </span>
        )}
      </div>
      {canManage && (
        <form
          className="workspace-form flex flex-wrap items-end gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            if (update.isPending) return;
            const form = event.currentTarget;
            const data = new FormData(form);
            update.mutate(
              {
                mobile: String(data.get("mobile")).trim(),
                role: data.get("role") as MemberRole,
              },
              { onSuccess: () => form.reset() },
            );
          }}
        >
          <label>
            Verified mobile number
            <input type="tel" name="mobile" placeholder="10-digit mobile number" maxLength={24} required />
          </label>
          <label>
            Role
            <select name="role" defaultValue="VIEWER">
              {roles.map((role) => (
                <option key={role}>{role}</option>
              ))}
            </select>
          </label>
          <button className="workspace-button primary" disabled={update.isPending}>
            Add member
          </button>
        </form>
      )}
      {update.error && (
        <p role="alert" className="text-sm text-rose-700">
          {update.error.message}
        </p>
      )}
      {members.isPending && <Skeleton count={2} />}
      {members.error && (
        <QueryError error={members.error} retry={() => void members.refetch()} />
      )}

      {/* Desktop Table */}
      {members.data && members.data.length > 0 && (
        <div className="hidden lg:block overflow-x-auto rounded-xl border border-slate-200/80">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">MEMBER</th>
                <th className="py-3 px-4">EMAIL / CONTACT</th>
                <th className="py-3 px-4">ROLE</th>
                <th className="py-3 px-4 text-right">ACCESS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {members.data.map((member) => {
                const fullName = [member.user.firstName, member.user.lastName]
                  .filter(Boolean)
                  .join(" ");
                const editable =
                  canManage && member.role !== "OWNER" && member.user.id !== user?.id;
                return (
                  <tr key={member.id} className="hover:bg-slate-50/70 transition">
                    <td className="py-3 px-4 font-semibold text-slate-900">{fullName}</td>
                    <td className="py-3 px-4 text-slate-600">{member.user.mobile || member.user.email || "—"}</td>
                    <td className="py-3 px-4">
                      {editable ? (
                        <select
                          className="workspace-button"
                          aria-label={`Role for ${member.user.mobile || member.user.email || fullName}`}
                          disabled={update.isPending}
                          value={member.role}
                          onChange={(event) =>
                            update.mutate({
                              id: member.id,
                              role: event.target.value as MemberRole,
                            })
                          }
                        >
                          {roles.map((role) => (
                            <option key={role}>{role}</option>
                          ))}
                        </select>
                      ) : (
                        <span className="workspace-tag">{member.role}</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right">
                      {editable ? (
                        <button
                          className="workspace-button"
                          disabled={update.isPending}
                          onClick={() => {
                            if (
                              confirm(
                                `Remove workspace access for ${member.user.mobile || member.user.email || fullName}?`,
                              )
                            ) {
                              update.mutate({ id: member.id });
                            }
                          }}
                        >
                          Remove access
                        </button>
                      ) : (
                        <span className="text-xs text-slate-400">Protected</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Mobile List */}
      <ul className="divide-y divide-slate-100 lg:hidden">
        {members.data?.map((member) => (
          <li key={member.id} className="flex flex-wrap items-center gap-3 py-3 text-sm">
            <div className="min-w-40 flex-1">
              <strong>
                {[member.user.firstName, member.user.lastName].filter(Boolean).join(" ")}
              </strong>
              <p className="break-all text-slate-600">{member.user.mobile || member.user.email || "—"}</p>
            </div>
            {canManage && member.role !== "OWNER" && member.user.id !== user?.id ? (
              <>
                <select
                  className="workspace-button"
                  aria-label={`Role for ${member.user.mobile || member.user.email || member.user.firstName}`}
                  disabled={update.isPending}
                  value={member.role}
                  onChange={(event) =>
                    update.mutate({ id: member.id, role: event.target.value as MemberRole })
                  }
                >
                  {roles.map((role) => (
                    <option key={role}>{role}</option>
                  ))}
                </select>
                <button
                  className="workspace-button"
                  disabled={update.isPending}
                  onClick={() => {
                    if (confirm(`Remove workspace access for ${member.user.mobile || member.user.email || member.user.firstName}?`)) {
                      update.mutate({ id: member.id });
                    }
                  }}
                >
                  Remove access
                </button>
              </>
            ) : (
              <span className="workspace-tag">{member.role}</span>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
