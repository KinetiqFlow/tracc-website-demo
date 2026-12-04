"use client";

import React, { useState } from "react";
import { Shield, ShieldAlert, Plus, Trash2, CheckCircle2, X } from "lucide-react";
import { AdminShell } from "@/components/AdminShell";
import { useDemo } from "@/lib/store";
import type { AdminPermissionMember, AdminRole } from "@/lib/types";

const ROLES: { role: AdminRole; summary: string; permissions: string[] }[] = [
  {
    role: "Full Administrator",
    summary: "Complete platform stewardship, including assigning/revoking access during board transitions.",
    permissions: [
      "Manage all website pages, announcements & events",
      "Send neighborhood-wide emails & view delivery history",
      "Manage resident contact roster & CSV imports",
      "Upload/archive documents & control access roles",
    ],
  },
  {
    role: "Board Member",
    summary: "Day-to-day HOA Board operations across communications, content, calendar, and documents.",
    permissions: [
      "Publish announcements, calendar events & documents",
      "Compose and send neighborhood email updates",
      "View and update resident contact records",
    ],
  },
  {
    role: "Communications Manager",
    summary: "Focused on resident updates, newsletters, announcements, and keeping email lists accurate.",
    permissions: [
      "Draft and publish website announcements",
      "Compose and send neighborhood email campaigns",
      "Resolve bounced emails & update contact preferences",
    ],
  },
  {
    role: "Committee Member",
    summary: "Scoped volunteer access for Social, Pool, Gate, or Landscape committee leads.",
    permissions: [
      "Draft announcements for Board review",
      "Propose or update committee calendar events",
      "Upload committee resources (no access to full contact roster)",
    ],
  },
];

export default function AdminPermissionsPage() {
  const { state, upsertAdminMember, removeAdminMember } = useDemo();
  const [adding, setAdding] = useState(false);
  const [newMember, setNewMember] = useState({
    name: "",
    title: "",
    email: "",
    role: "Committee Member" as AdminRole,
  });
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 4000);
  };

  const handleRoleChange = (member: AdminPermissionMember, role: AdminRole) => {
    upsertAdminMember({ ...member, role });
    showToast(`Updated ${member.name}'s simulated role to ${role}.`);
  };

  const handleToggleActive = (member: AdminPermissionMember) => {
    upsertAdminMember({ ...member, active: !member.active });
    showToast(`${member.active ? "Suspended" : "Restored"} simulated access for ${member.name}.`);
  };

  const handleAddMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMember.name.trim() || !newMember.email.trim()) return;
    upsertAdminMember({
      id: `adm-${Date.now()}`,
      name: newMember.name.trim(),
      title: newMember.title.trim() || "Volunteer",
      email: newMember.email.trim().toLowerCase(),
      role: newMember.role,
      active: true,
      assignedAt: new Date().toISOString().slice(0, 10),
    });
    showToast(`Added ${newMember.name} (${newMember.role}) to the simulated access roster.`);
    setNewMember({ name: "", title: "", email: "", role: "Committee Member" });
    setAdding(false);
  };

  return (
    <AdminShell
      title="Administrative Permissions & Board Handoff"
      subtitle="Conceptual role-based access model showing how TRACC can cleanly transition access when board or committee volunteers change."
      actions={
        <button
          type="button"
          onClick={() => setAdding(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-pine-800 hover:bg-pine-900 text-white text-xs font-semibold cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Assign Role
        </button>
      }
    >
      <div className="space-y-6">
        <div className="p-4 rounded-md bg-amber-50 border border-amber-200 flex items-start gap-3 text-xs text-amber-950">
          <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
          <span>
            <strong>Simulated Permissions Notice:</strong> This screen demonstrates conceptual
            role-based access control for Board review. It is simulated in local browser state and
            does <strong>not</strong> represent production-grade authentication or authorization. In
            production, each board and committee member would sign in with an individual MFA-capable
            account rather than sharing a single password.
          </span>
        </div>

        {toast && (
          <div className="p-3.5 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>{toast}</span>
          </div>
        )}

        {/* Role Definitions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {ROLES.map((r) => (
            <div key={r.role} className="bg-white rounded-md border border-stone-200 p-5 space-y-2.5">
              <div className="flex items-center gap-2 text-pine-900">
                <Shield className="w-4 h-4" />
                <h2 className="text-base font-serif font-semibold">{r.role}</h2>
              </div>
              <p className="text-xs text-stone-600">{r.summary}</p>
              <ul className="space-y-1 text-xs text-stone-700 list-disc pl-4 pt-1">
                {r.permissions.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Active Roster */}
        <div className="bg-white rounded-md border border-stone-200 overflow-hidden">
          <div className="px-5 py-4 border-b border-stone-200">
            <h2 className="text-base font-serif font-semibold text-stone-950">
              Assigned Board &amp; Volunteer Access (Simulated)
            </h2>
          </div>
          <div className="divide-y divide-stone-200">
            {state.adminMembers.map((m) => (
              <div
                key={m.id}
                className="p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm text-stone-950">{m.name}</span>
                    <span className="text-xs text-stone-500">· {m.title}</span>
                    {!m.active && (
                      <span className="px-2 py-0.5 rounded bg-stone-200 text-stone-700 text-[10px] font-semibold">
                        Access Paused
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-stone-500 mt-0.5">
                    {m.email} · Assigned {m.assignedAt}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={m.role}
                    onChange={(e) => handleRoleChange(m, e.target.value as AdminRole)}
                    aria-label={`Role for ${m.name}`}
                    className="px-2.5 py-1.5 text-xs border border-stone-300 rounded-md bg-white font-medium"
                  >
                    {ROLES.map((r) => (
                      <option key={r.role} value={r.role}>
                        {r.role}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => handleToggleActive(m)}
                    className="px-2.5 py-1.5 rounded border border-stone-300 bg-white hover:bg-stone-50 text-xs font-medium text-stone-700 cursor-pointer"
                  >
                    {m.active ? "Suspend" : "Restore"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      removeAdminMember(m.id);
                      showToast(`Removed ${m.name} from simulated access list.`);
                    }}
                    className="p-1.5 rounded border border-stone-300 text-red-600 hover:bg-red-50 cursor-pointer"
                    aria-label={`Remove ${m.name}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Add Member Modal */}
      {adding && (
        <div
          className="fixed inset-0 z-[60] bg-black/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleAddMember}
            className="bg-white rounded-lg border border-stone-200 max-w-md w-full p-6 shadow-xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-serif font-semibold text-stone-950">
                Assign Simulated Access Role
              </h2>
              <button
                type="button"
                onClick={() => setAdding(false)}
                className="p-1 text-stone-500 hover:text-stone-900 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">Name *</label>
                <input
                  type="text"
                  required
                  value={newMember.name}
                  onChange={(e) => setNewMember({ ...newMember, name: e.target.value })}
                  placeholder="e.g., Casey Jordan"
                  className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Board / Committee Title
                </label>
                <input
                  type="text"
                  value={newMember.title}
                  onChange={(e) => setNewMember({ ...newMember, title: e.target.value })}
                  placeholder="e.g., Pool Committee Lead"
                  className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Demo Email *
                </label>
                <input
                  type="email"
                  required
                  value={newMember.email}
                  onChange={(e) => setNewMember({ ...newMember, email: e.target.value })}
                  placeholder="volunteer.demo@example.com"
                  className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">Role</label>
                <select
                  value={newMember.role}
                  onChange={(e) => setNewMember({ ...newMember, role: e.target.value as AdminRole })}
                  className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md bg-white"
                >
                  {ROLES.map((r) => (
                    <option key={r.role} value={r.role}>
                      {r.role}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setAdding(false)}
                className="px-4 py-2 rounded-md bg-stone-100 text-xs font-semibold text-stone-800 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-md bg-pine-800 hover:bg-pine-900 text-white text-xs font-semibold cursor-pointer"
              >
                Assign Role
              </button>
            </div>
          </form>
        </div>
      )}
    </AdminShell>
  );
}
