"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Plus,
  Edit3,
  Trash2,
  CheckCircle2,
  Ban,
  RotateCcw,
  Globe,
  ExternalLink,
  X,
} from "lucide-react";
import { AdminShell } from "@/components/AdminShell";
import { useDemo } from "@/lib/store";
import type { CommunityEvent, EventCategory } from "@/lib/types";

const CATEGORIES: EventCategory[] = [
  "HOA Meetings",
  "Social Events",
  "Community Maintenance",
  "Pool Reservations",
  "Volunteer Activities",
];

function createEmptyEvent(): CommunityEvent {
  return {
    id: `evt-${Date.now()}`,
    title: "",
    category: "Social Events",
    date: "2027-01-24",
    startTime: "10:00 AM",
    endTime: "12:00 PM",
    location: "TRACC Pool House",
    description: "",
    status: "scheduled",
    published: true,
    isDemoData: true,
  };
}

export default function AdminCalendarPage() {
  const { state, upsertEvent, deleteEvent } = useDemo();
  const [editing, setEditing] = useState<CommunityEvent | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 4000);
  };

  const sortedEvents = [...state.events].sort((a, b) => a.date.localeCompare(b.date));

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.title.trim()) return;
    upsertEvent(editing);
    showToast(`Saved "${editing.title}" — reflected on the public Community Calendar.`);
    setEditing(null);
  };

  return (
    <AdminShell
      title="Community Calendar Management"
      subtitle="Create, edit, publish, or cancel neighborhood events, meetings, maintenance windows, and pool reservations."
      actions={
        <button
          type="button"
          onClick={() => setEditing(createEmptyEvent())}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-pine-800 hover:bg-pine-900 text-white text-xs font-semibold cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Community Event
        </button>
      }
    >
      <div className="space-y-5">
        {toast && (
          <div className="p-3.5 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
              <span>{toast}</span>
            </div>
            <Link
              href="/calendar"
              className="text-xs font-semibold underline inline-flex items-center gap-1 shrink-0"
            >
              View Public Calendar
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}

        <div className="bg-white rounded-md border border-stone-200 divide-y divide-stone-200">
          {sortedEvents.map((evt) => (
            <div
              key={evt.id}
              className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="px-2 py-0.5 rounded bg-stone-100 text-stone-700 font-medium">
                    {evt.category}
                  </span>
                  {evt.status === "cancelled" ? (
                    <span className="px-2 py-0.5 rounded bg-red-100 text-red-800 font-semibold">
                      Cancelled
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 font-semibold">
                      Scheduled
                    </span>
                  )}
                  <span
                    className={`px-2 py-0.5 rounded font-medium ${
                      evt.published
                        ? "bg-pine-50 text-pine-900"
                        : "bg-stone-200 text-stone-700"
                    }`}
                  >
                    {evt.published ? "Published" : "Hidden Draft"}
                  </span>
                </div>
                <h2
                  className={`text-base font-serif font-semibold ${
                    evt.status === "cancelled" ? "line-through text-stone-500" : "text-stone-950"
                  }`}
                >
                  {evt.title}
                </h2>
                <p className="text-xs text-stone-600">
                  {evt.date} · {evt.startTime} – {evt.endTime} · {evt.location}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    upsertEvent({ ...evt, published: !evt.published });
                    showToast(
                      `${evt.published ? "Unpublished" : "Published"} "${evt.title}".`
                    );
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-stone-300 bg-white hover:bg-stone-50 text-xs font-medium text-stone-800 cursor-pointer"
                >
                  <Globe className="w-3.5 h-3.5" />
                  {evt.published ? "Unpublish" : "Publish"}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const nextStatus = evt.status === "cancelled" ? "scheduled" : "cancelled";
                    upsertEvent({ ...evt, status: nextStatus });
                    showToast(
                      `${nextStatus === "cancelled" ? "Cancelled" : "Restored"} "${evt.title}".`
                    );
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-stone-300 bg-white hover:bg-stone-50 text-xs font-medium text-stone-800 cursor-pointer"
                >
                  {evt.status === "cancelled" ? (
                    <>
                      <RotateCcw className="w-3.5 h-3.5" />
                      Restore
                    </>
                  ) : (
                    <>
                      <Ban className="w-3.5 h-3.5" />
                      Cancel Event
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setEditing({ ...evt })}
                  className="p-1.5 rounded border border-stone-300 text-stone-600 hover:text-stone-900 cursor-pointer"
                  aria-label="Edit event"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    deleteEvent(evt.id);
                    showToast(`Deleted "${evt.title}".`);
                  }}
                  className="p-1.5 rounded border border-stone-300 text-red-600 hover:bg-red-50 cursor-pointer"
                  aria-label="Delete event"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Add / Edit Event Modal */}
      {editing && (
        <div
          className="fixed inset-0 z-[60] bg-black/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSave}
            className="bg-white rounded-lg border border-stone-200 max-w-lg w-full p-6 shadow-xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-serif font-semibold text-stone-950">
                {state.events.some((e) => e.id === editing.id)
                  ? "Edit Community Event"
                  : "Create Community Event"}
              </h2>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="p-1 text-stone-500 hover:text-stone-900 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Event Title *
                </label>
                <input
                  type="text"
                  required
                  value={editing.title}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  placeholder="e.g., Spring Neighborhood Garage Sale"
                  className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">Category</label>
                  <select
                    value={editing.category}
                    onChange={(e) =>
                      setEditing({ ...editing, category: e.target.value as EventCategory })
                    }
                    className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md bg-white"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">Date *</label>
                  <input
                    type="date"
                    required
                    value={editing.date}
                    onChange={(e) => setEditing({ ...editing, date: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Start Time
                  </label>
                  <input
                    type="text"
                    value={editing.startTime}
                    onChange={(e) => setEditing({ ...editing, startTime: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">End Time</label>
                  <input
                    type="text"
                    value={editing.endTime}
                    onChange={(e) => setEditing({ ...editing, endTime: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">Location</label>
                <input
                  type="text"
                  value={editing.location}
                  onChange={(e) => setEditing({ ...editing, location: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={editing.description}
                  onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md"
                />
              </div>

              <label className="flex items-center gap-2 text-xs text-stone-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editing.published}
                  onChange={(e) => setEditing({ ...editing, published: e.target.checked })}
                />
                Publish immediately to the public Community Calendar
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-4 py-2 rounded-md bg-stone-100 text-xs font-semibold text-stone-800 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-md bg-pine-800 hover:bg-pine-900 text-white text-xs font-semibold cursor-pointer"
              >
                Save Event
              </button>
            </div>
          </form>
        </div>
      )}
    </AdminShell>
  );
}
