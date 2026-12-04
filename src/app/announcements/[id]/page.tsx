"use client";

import React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Calendar, User, Pin, Archive } from "lucide-react";
import { PublicShell } from "@/components/PublicShell";
import { useDemo } from "@/lib/store";

function formatDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export default function AnnouncementDetailPage() {
  const params = useParams<{ id: string }>();
  const { state } = useDemo();

  const item = state.announcements.find((a) => a.id === params?.id);

  if (!item) {
    return (
      <PublicShell>
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center space-y-4">
          <h1 className="text-2xl font-serif font-semibold text-stone-950">
            Announcement Not Found
          </h1>
          <p className="text-sm text-stone-600">
            This announcement may have been removed or reset in the demonstration data.
          </p>
          <Link
            href="/announcements"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-pine-800 hover:underline"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Announcements
          </Link>
        </div>
      </PublicShell>
    );
  }

  const related = state.announcements
    .filter((a) => a.id !== item.id && a.status === "published")
    .slice(0, 3);

  return (
    <PublicShell>
      <article className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
        <Link
          href="/announcements"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-pine-800 hover:text-pine-950 mb-6"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Community Announcements
        </Link>

        <div className="bg-white rounded-md border border-stone-200 p-6 sm:p-10">
          <div className="flex flex-wrap items-center gap-2 text-xs mb-4">
            <span className="px-2.5 py-0.5 rounded bg-stone-100 text-stone-700 font-medium">
              {item.category}
            </span>
            {item.important && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded bg-pine-100 text-pine-900 font-semibold">
                <Pin className="w-3 h-3" />
                Important Notice
              </span>
            )}
            {item.status === "archived" && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded bg-stone-200 text-stone-700 font-medium">
                <Archive className="w-3 h-3" />
                Archived Historical Notice
              </span>
            )}
            {item.isDemoData && (
              <span className="px-2.5 py-0.5 rounded bg-sand-100 text-sand-700 font-medium">
                Demonstration Announcement
              </span>
            )}
          </div>

          <h1 className="text-2xl sm:text-3xl font-serif font-semibold text-stone-950 leading-snug">
            {item.title}
          </h1>

          <div className="mt-4 pb-6 border-b border-stone-200 flex flex-wrap items-center gap-4 text-xs text-stone-500">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" />
              Published {formatDate(item.publishedAt)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <User className="w-3.5 h-3.5" />
              {item.author}
            </span>
          </div>

          <div className="mt-6 space-y-4 text-stone-700 text-base leading-relaxed whitespace-pre-line">
            {item.content}
          </div>
        </div>

        {related.length > 0 && (
          <div className="mt-10 space-y-4">
            <h2 className="text-lg font-serif font-semibold text-stone-950">
              More Recent Announcements
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {related.map((r) => (
                <Link
                  key={r.id}
                  href={`/announcements/${r.id}`}
                  className="p-4 rounded-md bg-white border border-stone-200 hover:border-pine-700/40 transition-colors"
                >
                  <div className="text-[11px] font-medium text-sand-700">{r.category}</div>
                  <div className="mt-1 text-sm font-serif font-semibold text-stone-950 line-clamp-2">
                    {r.title}
                  </div>
                  <div className="mt-2 text-xs text-stone-500">{formatDate(r.publishedAt)}</div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </article>
    </PublicShell>
  );
}
