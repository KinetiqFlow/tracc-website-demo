"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { Search, Pin, Star, Archive, ArrowRight, Megaphone } from "lucide-react";
import { PublicShell } from "@/components/PublicShell";
import { useDemo } from "@/lib/store";
import type { AnnouncementCategory } from "@/lib/types";

const CATEGORIES: ("All" | AnnouncementCategory)[] = [
  "All",
  "Community Update",
  "HOA Governance",
  "Pool & Amenities",
  "Gate & Security",
  "Maintenance",
  "Social & Events",
];

function formatDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export default function AnnouncementsPage() {
  const { state } = useDemo();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<"All" | AnnouncementCategory>("All");
  const [view, setView] = useState<"current" | "archived">("current");

  const filtered = useMemo(() => {
    return state.announcements
      .filter((a) => (view === "current" ? a.status === "published" : a.status === "archived"))
      .filter((a) => (category === "All" ? true : a.category === category))
      .filter((a) => {
        if (!search.trim()) return true;
        const q = search.toLowerCase();
        return (
          a.title.toLowerCase().includes(q) ||
          a.summary.toLowerCase().includes(q) ||
          a.content.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (view === "current") {
          if (a.important !== b.important) return a.important ? -1 : 1;
          if (a.featured !== b.featured) return a.featured ? -1 : 1;
        }
        return b.publishedAt.localeCompare(a.publishedAt);
      });
  }, [state.announcements, view, category, search]);

  const currentCount = state.announcements.filter((a) => a.status === "published").length;
  const archivedCount = state.announcements.filter((a) => a.status === "archived").length;

  return (
    <PublicShell>
      <section className="bg-white border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-sand-700">
                Neighborhood News
              </p>
              <h1 className="mt-1 text-3xl sm:text-4xl font-serif font-semibold text-stone-950">
                Community Announcements
              </h1>
              <p className="mt-2 text-sm sm:text-base text-stone-600 max-w-2xl">
                Official updates from the HOA Board and committees—organized by category and date,
                with historical notices archived cleanly so current news stays easy to find.
              </p>
            </div>
            <Link
              href="/admin/content"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-pine-50 hover:bg-pine-100 text-pine-900 border border-pine-200 text-xs font-semibold self-start md:self-auto"
            >
              <Megaphone className="w-3.5 h-3.5" />
              Post Announcement (Board Demo)
            </Link>
          </div>

          {/* Search & View Controls */}
          <div className="mt-7 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
            <div className="inline-flex rounded-md bg-stone-100 p-1 border border-stone-200 self-start">
              <button
                type="button"
                onClick={() => setView("current")}
                className={`px-3.5 py-1.5 rounded text-xs font-semibold transition-colors cursor-pointer ${
                  view === "current"
                    ? "bg-white text-pine-900 shadow-xs"
                    : "text-stone-600 hover:text-stone-900"
                }`}
              >
                Current ({currentCount})
              </button>
              <button
                type="button"
                onClick={() => setView("archived")}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded text-xs font-semibold transition-colors cursor-pointer ${
                  view === "archived"
                    ? "bg-white text-pine-900 shadow-xs"
                    : "text-stone-600 hover:text-stone-900"
                }`}
              >
                <Archive className="w-3.5 h-3.5" />
                Historical &amp; Archived ({archivedCount})
              </button>
            </div>

            <div className="relative flex-1 sm:max-w-xs">
              <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search announcements..."
                aria-label="Search announcements"
                className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-stone-300 rounded-md focus:outline-none focus:border-pine-700"
              />
            </div>
          </div>

          {/* Category Filter Chips */}
          <div className="mt-4 flex flex-wrap gap-2">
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

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        {view === "archived" && (
          <div className="mb-6 p-4 rounded-md bg-stone-100 border border-stone-200 text-xs text-stone-700">
            <strong>Historical Archive:</strong> These notices are preserved for neighborhood
            reference and are no longer active. Dates reflect their original publication.
          </div>
        )}

        {filtered.length === 0 ? (
          <div className="bg-white rounded-md border border-stone-200 p-10 text-center text-sm text-stone-500">
            No announcements match your current filters.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filtered.map((item) => (
              <article
                key={item.id}
                className={`p-6 rounded-md bg-white border flex flex-col justify-between transition-colors hover:border-pine-700/40 ${
                  item.important
                    ? "border-l-4 border-l-pine-800 border-stone-200"
                    : "border-stone-200"
                }`}
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs mb-2.5">
                    <span className="px-2 py-0.5 rounded bg-stone-100 text-stone-700 font-medium">
                      {item.category}
                    </span>
                    {item.important && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-pine-100 text-pine-900 font-semibold">
                        <Pin className="w-3 h-3" />
                        Important
                      </span>
                    )}
                    {item.featured && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-sand-100 text-sand-700 font-semibold">
                        <Star className="w-3 h-3" />
                        Featured
                      </span>
                    )}
                    {item.isHistorical ? (
                      <span className="px-2 py-0.5 rounded bg-stone-200 text-stone-700 font-medium">
                        Historical Public Record
                      </span>
                    ) : item.isDemoData ? (
                      <span className="px-2 py-0.5 rounded bg-sand-50 border border-sand-200 text-sand-700">
                        Demo Notice
                      </span>
                    ) : null}
                  </div>
                  <h2 className="text-xl font-serif font-semibold text-stone-950">
                    <Link
                      href={`/announcements/${item.id}`}
                      className="hover:text-pine-800 transition-colors"
                    >
                      {item.title}
                    </Link>
                  </h2>
                  <p className="mt-2 text-sm text-stone-600 leading-relaxed">{item.summary}</p>
                </div>

                <div className="mt-5 pt-3.5 border-t border-stone-100 flex items-center justify-between text-xs">
                  <span className="text-stone-500">
                    {formatDate(item.publishedAt)} · {item.author}
                  </span>
                  <Link
                    href={`/announcements/${item.id}`}
                    className="inline-flex items-center gap-1 font-semibold text-pine-800 hover:text-pine-950"
                  >
                    Read more
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </PublicShell>
  );
}
