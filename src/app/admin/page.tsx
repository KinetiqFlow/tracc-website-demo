"use client";

import React from "react";
import Link from "next/link";
import {
  Home,
  MailCheck,
  AlertCircle,
  Megaphone,
  Calendar,
  Send,
  FolderOpen,
  ArrowRight,
  Activity,
  Plus,
} from "lucide-react";
import { AdminShell } from "@/components/AdminShell";
import { useDemo } from "@/lib/store";

function formatRelative(iso: string) {
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return iso;
  return dt.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export default function AdminDashboardPage() {
  const { state } = useDemo();

  const totalProperties = state.properties.length;
  const propsWithEmail = state.properties.filter((p) =>
    p.contacts.some((c) => c.email.trim().length > 0)
  ).length;
  const missingContactCount = totalProperties - propsWithEmail;
  const activeAnnouncements = state.announcements.filter((a) => a.status === "published").length;
  const upcomingEvents = state.events.filter(
    (e) => e.published && e.status === "scheduled"
  ).length;
  const openRequests = state.residentRequests.filter(
    (r) => r.status === "New" || r.status === "Under Review" || r.status === "Additional Information Required"
  ).length;
  const recentDocs = [...state.documents]
    .filter((d) => !d.archived)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, 4);

  const kpis = [
    {
      label: "Total Community Properties",
      value: totalProperties,
      sub: "Fictional 132-home TRACC demo roster",
      icon: Home,
      href: "/admin/contacts",
      accent: "text-pine-800 bg-pine-50",
    },
    {
      label: "Properties with Email Contacts",
      value: `${propsWithEmail} (${Math.round((propsWithEmail / totalProperties) * 100)}%)`,
      sub: "Automatically synced to email lists",
      icon: MailCheck,
      href: "/admin/contacts",
      accent: "text-emerald-800 bg-emerald-50",
    },
    {
      label: "Missing Contact Info",
      value: missingContactCount,
      sub: "Properties needing welcome follow-up",
      icon: AlertCircle,
      href: "/admin/contacts?filter=missing",
      accent: "text-amber-800 bg-amber-50",
    },
    {
      label: "Active Announcements",
      value: activeAnnouncements,
      sub: "Live on the public website",
      icon: Megaphone,
      href: "/admin/content",
      accent: "text-pine-800 bg-pine-50",
    },
    {
      label: "Upcoming Published Events",
      value: upcomingEvents,
      sub: "Visible on community calendar",
      icon: Calendar,
      href: "/admin/calendar",
      accent: "text-sand-700 bg-sand-100",
    },
    {
      label: "Open Resident Requests",
      value: openRequests,
      sub: `${state.residentRequests.length} total digital form submissions`,
      icon: Send,
      href: "/admin/requests",
      accent: "text-pine-800 bg-pine-50",
    },
  ];

  return (
    <AdminShell
      title="Board Administration Dashboard"
      subtitle="Overview of community communications, resident contact health, and website content—based on the fictional demonstration dataset."
      actions={
        <>
          <Link
            href="/admin/content"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-pine-800 hover:bg-pine-900 text-white text-xs font-semibold transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            New Announcement
          </Link>
          <Link
            href="/admin/communications"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-white hover:bg-stone-100 text-stone-900 border border-stone-300 text-xs font-semibold transition-colors"
          >
            <Send className="w-3.5 h-3.5" />
            Compose Email
          </Link>
        </>
      }
    >
      <div className="space-y-6">
        {/* KPI Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {kpis.map((kpi) => {
            const Icon = kpi.icon;
            return (
              <Link
                key={kpi.label}
                href={kpi.href}
                className="bg-white rounded-md border border-stone-200 hover:border-pine-700/40 p-5 flex items-start justify-between gap-4 transition-colors"
              >
                <div>
                  <div className="text-xs font-medium text-stone-500">{kpi.label}</div>
                  <div className="mt-1.5 font-serif text-2xl font-semibold text-stone-950">
                    {kpi.value}
                  </div>
                  <div className="mt-1 text-xs text-stone-500">{kpi.sub}</div>
                </div>
                <div className={`w-10 h-10 rounded-md flex items-center justify-center shrink-0 ${kpi.accent}`}>
                  <Icon className="w-5 h-5" />
                </div>
              </Link>
            );
          })}
        </div>

        {/* Middle Row: Recent Communications + Recently Updated Documents */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white rounded-md border border-stone-200 overflow-hidden">
            <div className="px-5 py-4 border-b border-stone-200 flex items-center justify-between">
              <h2 className="text-base font-serif font-semibold text-stone-950">
                Recent Neighborhood Communications
              </h2>
              <Link
                href="/admin/communications"
                className="text-xs font-semibold text-pine-800 hover:underline inline-flex items-center gap-1"
              >
                Manage emails
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="divide-y divide-stone-200">
              {state.campaigns.slice(0, 4).map((cmp) => (
                <div key={cmp.id} className="p-4 flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs mb-1">
                      <span
                        className={`px-2 py-0.5 rounded font-semibold uppercase text-[10px] ${
                          cmp.status === "sent"
                            ? "bg-emerald-50 text-emerald-800"
                            : cmp.status === "scheduled"
                            ? "bg-sky-50 text-sky-800"
                            : "bg-stone-100 text-stone-700"
                        }`}
                      >
                        {cmp.status}
                      </span>
                      <span className="text-stone-500">{cmp.recipientGroupLabel}</span>
                    </div>
                    <div className="text-sm font-semibold text-stone-950 truncate">
                      {cmp.subject}
                    </div>
                    <div className="text-xs text-stone-500 mt-0.5">
                      {cmp.recipientCount} recipients
                      {cmp.stats
                        ? ` · ${cmp.stats.delivered} delivered · ${cmp.stats.bounced} bounced`
                        : ""}
                    </div>
                  </div>
                  <span className="text-xs text-stone-400 shrink-0">
                    {formatRelative(cmp.sentAt || cmp.createdAt)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 bg-white rounded-md border border-stone-200 overflow-hidden">
            <div className="px-5 py-4 border-b border-stone-200 flex items-center justify-between">
              <h2 className="text-base font-serif font-semibold text-stone-950">
                Recently Updated Documents
              </h2>
              <Link
                href="/admin/documents"
                className="text-xs font-semibold text-pine-800 hover:underline inline-flex items-center gap-1"
              >
                All docs
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="divide-y divide-stone-200">
              {recentDocs.map((doc) => (
                <div key={doc.id} className="p-4 flex items-start gap-3">
                  <FolderOpen className="w-4 h-4 text-pine-800 mt-0.5 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-medium text-stone-950 truncate">{doc.title}</div>
                    <div className="text-xs text-stone-500 mt-0.5">
                      {doc.category} · {doc.visibility === "public" ? "Public" : "Resident-Only"} ·{" "}
                      {doc.updatedAt}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Recent Administrative Activity */}
        <div className="bg-white rounded-md border border-stone-200 overflow-hidden">
          <div className="px-5 py-4 border-b border-stone-200 flex items-center gap-2">
            <Activity className="w-4 h-4 text-pine-800" />
            <h2 className="text-base font-serif font-semibold text-stone-950">
              Recent Administrative Activity
            </h2>
          </div>
          <div className="divide-y divide-stone-200">
            {state.activityLog.slice(0, 6).map((act) => (
              <div key={act.id} className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-2 text-sm">
                <div>
                  <span className="font-semibold text-stone-900">{act.action}:</span>{" "}
                  <span className="text-stone-600">{act.detail}</span>
                </div>
                <span className="text-xs text-stone-400">{formatRelative(act.timestamp)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
