"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
  Calendar as CalendarIcon,
  List,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Clock,
  Info,
  X,
} from "lucide-react";
import { PublicShell } from "@/components/PublicShell";
import { useDemo } from "@/lib/store";
import type { CommunityEvent, EventCategory } from "@/lib/types";

const CATEGORIES: ("All" | EventCategory)[] = [
  "All",
  "HOA Meetings",
  "Social Events",
  "Community Maintenance",
  "Pool Reservations",
  "Volunteer Activities",
];

const CATEGORY_STYLES: Record<EventCategory, string> = {
  "HOA Meetings": "bg-pine-100 text-pine-900 border-pine-200",
  "Social Events": "bg-sand-100 text-sand-700 border-sand-200",
  "Community Maintenance": "bg-amber-50 text-amber-900 border-amber-200",
  "Pool Reservations": "bg-sky-50 text-sky-900 border-sky-200",
  "Volunteer Activities": "bg-emerald-50 text-emerald-900 border-emerald-200",
};

function formatLongDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export default function CalendarPage() {
  const { state } = useDemo();
  const [viewMode, setViewMode] = useState<"calendar" | "list">("calendar");
  const [category, setCategory] = useState<"All" | EventCategory>("All");
  const [currentMonth, setCurrentMonth] = useState(() => new Date(2026, 11, 1)); // Dec 2026
  const [selectedEvent, setSelectedEvent] = useState<CommunityEvent | null>(null);

  const visibleEvents = useMemo(() => {
    return state.events
      .filter((e) => e.published)
      .filter((e) => (category === "All" ? true : e.category === category))
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [state.events, category]);

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();
  const monthLabel = currentMonth.toLocaleString("en-US", { month: "long", year: "numeric" });

  const calendarDays = useMemo(() => {
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells: { day: number | null; iso: string | null }[] = [];
    for (let i = 0; i < firstDay; i++) cells.push({ day: null, iso: null });
    for (let d = 1; d <= daysInMonth; d++) {
      const iso = `${year}-${String(month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
      cells.push({ day: d, iso });
    }
    return cells;
  }, [year, month]);

  const eventsByDate = useMemo(() => {
    const map: Record<string, CommunityEvent[]> = {};
    for (const e of visibleEvents) {
      if (!map[e.date]) map[e.date] = [];
      map[e.date].push(e);
    }
    return map;
  }, [visibleEvents]);

  return (
    <PublicShell>
      <section className="bg-white border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-sand-700">
                Neighborhood Schedule
              </p>
              <h1 className="mt-1 text-3xl sm:text-4xl font-serif font-semibold text-stone-950">
                Community Calendar
              </h1>
              <p className="mt-2 text-sm sm:text-base text-stone-600 max-w-2xl">
                HOA Board meetings, social gatherings, scheduled maintenance, volunteer clean-ups,
                and private pool reservations in one clear schedule.
              </p>
            </div>

            <div className="flex items-center gap-2.5 self-start md:self-auto">
              <div className="inline-flex rounded-md bg-stone-100 p-1 border border-stone-200">
                <button
                  type="button"
                  onClick={() => setViewMode("calendar")}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold cursor-pointer ${
                    viewMode === "calendar"
                      ? "bg-white text-pine-900 shadow-xs"
                      : "text-stone-600 hover:text-stone-900"
                  }`}
                >
                  <CalendarIcon className="w-3.5 h-3.5" />
                  Calendar View
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("list")}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold cursor-pointer ${
                    viewMode === "list"
                      ? "bg-white text-pine-900 shadow-xs"
                      : "text-stone-600 hover:text-stone-900"
                  }`}
                >
                  <List className="w-3.5 h-3.5" />
                  Upcoming List
                </button>
              </div>
              <Link
                href="/admin/calendar"
                className="px-3.5 py-2 rounded-md bg-pine-50 hover:bg-pine-100 text-pine-900 border border-pine-200 text-xs font-semibold"
              >
                Manage Events
              </Link>
            </div>
          </div>

          {/* Category Filters */}
          <div className="mt-6 flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3 py-1 rounded text-xs font-medium border transition-colors cursor-pointer ${
                  category === cat
                    ? "bg-pine-800 text-white border-pine-800"
                    : "bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
        <div className="p-3.5 rounded-md bg-sand-50 border border-sand-200 flex items-start gap-2.5 text-xs text-stone-700">
          <Info className="w-4 h-4 text-sand-700 shrink-0 mt-0.5" />
          <span>
            <strong>Demonstration Schedule:</strong> Future dates shown below are fictional sample
            events created for this interactive prototype and do not represent official HOA
            commitments.
          </span>
        </div>

        {viewMode === "calendar" ? (
          <div className="bg-white rounded-md border border-stone-200 overflow-hidden">
            <div className="px-5 py-4 border-b border-stone-200 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setCurrentMonth(new Date(year, month - 1, 1))}
                className="p-1.5 rounded hover:bg-stone-100 text-stone-700 cursor-pointer"
                aria-label="Previous month"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <h2 className="text-lg font-serif font-semibold text-stone-950">{monthLabel}</h2>
              <button
                type="button"
                onClick={() => setCurrentMonth(new Date(year, month + 1, 1))}
                className="p-1.5 rounded hover:bg-stone-100 text-stone-700 cursor-pointer"
                aria-label="Next month"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-7 border-b border-stone-200 bg-stone-50 text-center text-xs font-semibold text-stone-600">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
                <div key={d} className="py-2.5">
                  {d}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 divide-x divide-y divide-stone-200">
              {calendarDays.map((cell, idx) => {
                const dayEvents = cell.iso ? eventsByDate[cell.iso] || [] : [];
                return (
                  <div
                    key={idx}
                    className={`min-h-[92px] sm:min-h-[115px] p-1.5 sm:p-2 ${
                      cell.day ? "bg-white" : "bg-stone-50/60"
                    }`}
                  >
                    {cell.day && (
                      <>
                        <div className="text-xs font-semibold text-stone-700 mb-1">{cell.day}</div>
                        <div className="space-y-1">
                          {dayEvents.map((evt) => (
                            <button
                              key={evt.id}
                              type="button"
                              onClick={() => setSelectedEvent(evt)}
                              className={`w-full text-left px-1.5 py-1 rounded border text-[11px] leading-tight truncate cursor-pointer transition-opacity hover:opacity-90 ${
                                evt.status === "cancelled"
                                  ? "bg-red-50 text-red-800 border-red-200 line-through"
                                  : CATEGORY_STYLES[evt.category]
                              }`}
                            >
                              {evt.title}
                            </button>
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="space-y-3.5">
            {visibleEvents.length === 0 ? (
              <div className="bg-white rounded-md border border-stone-200 p-10 text-center text-sm text-stone-500">
                No events found in this category.
              </div>
            ) : (
              visibleEvents.map((evt) => (
                <div
                  key={evt.id}
                  className="bg-white rounded-md border border-stone-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span
                        className={`px-2 py-0.5 rounded border font-medium ${CATEGORY_STYLES[evt.category]}`}
                      >
                        {evt.category}
                      </span>
                      {evt.status === "cancelled" && (
                        <span className="px-2 py-0.5 rounded bg-red-100 text-red-800 font-semibold">
                          Cancelled
                        </span>
                      )}
                      {evt.isDemoData && (
                        <span className="px-2 py-0.5 rounded bg-stone-100 text-stone-600">
                          Demo Event
                        </span>
                      )}
                    </div>
                    <h3
                      className={`text-lg font-serif font-semibold ${
                        evt.status === "cancelled"
                          ? "line-through text-stone-500"
                          : "text-stone-950"
                      }`}
                    >
                      {evt.title}
                    </h3>
                    <p className="text-sm text-stone-600">{evt.description}</p>
                    <div className="flex flex-wrap gap-4 pt-1 text-xs text-stone-500">
                      <span className="inline-flex items-center gap-1">
                        <CalendarIcon className="w-3.5 h-3.5" />
                        {formatLongDate(evt.date)}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {evt.startTime} – {evt.endTime}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5" />
                        {evt.location}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </section>

      {/* Event Detail Modal */}
      {selectedEvent && (
        <div
          className="fixed inset-0 z-[60] bg-black/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedEvent(null)}
        >
          <div
            className="bg-white rounded-lg border border-stone-200 max-w-lg w-full p-6 shadow-xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs">
                  <span
                    className={`px-2 py-0.5 rounded border font-medium ${CATEGORY_STYLES[selectedEvent.category]}`}
                  >
                    {selectedEvent.category}
                  </span>
                  {selectedEvent.status === "cancelled" && (
                    <span className="px-2 py-0.5 rounded bg-red-100 text-red-800 font-semibold">
                      Cancelled
                    </span>
                  )}
                </div>
                <h3 className="text-xl font-serif font-semibold text-stone-950">
                  {selectedEvent.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedEvent(null)}
                className="p-1 text-stone-500 hover:text-stone-900 cursor-pointer"
                aria-label="Close event details"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-1.5 text-sm text-stone-700 bg-stone-50 p-3.5 rounded-md border border-stone-200">
              <div className="flex items-center gap-2">
                <CalendarIcon className="w-4 h-4 text-pine-800" />
                <span>{formatLongDate(selectedEvent.date)}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-pine-800" />
                <span>
                  {selectedEvent.startTime} – {selectedEvent.endTime}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-pine-800" />
                <span>{selectedEvent.location}</span>
              </div>
            </div>
            <p className="text-sm text-stone-600 leading-relaxed">{selectedEvent.description}</p>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedEvent(null)}
                className="px-4 py-2 rounded-md bg-pine-800 hover:bg-pine-900 text-white text-sm font-medium cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </PublicShell>
  );
}
