"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Plus,
  Edit3,
  Eye,
  Pin,
  Star,
  Trash2,
  CheckCircle2,
  Globe,
  Archive,
  FileEdit,
  X,
  ExternalLink,
} from "lucide-react";
import { AdminShell } from "@/components/AdminShell";
import { useDemo } from "@/lib/store";
import type { Announcement, AnnouncementCategory, AnnouncementStatus } from "@/lib/types";

const CATEGORIES: AnnouncementCategory[] = [
  "Community Update",
  "HOA Governance",
  "Pool & Amenities",
  "Gate & Security",
  "Maintenance",
  "Social & Events",
];

function createEmptyAnnouncement(): Announcement {
  return {
    id: `ann-${Date.now()}`,
    title: "",
    slug: "",
    category: "Community Update",
    summary: "",
    content: "",
    publishedAt: new Date().toISOString().slice(0, 10),
    author: "TRACC Board of Directors",
    status: "draft",
    featured: false,
    important: false,
    isDemoData: true,
  };
}

export default function AdminContentPage() {
  const { state, upsertAnnouncement, deleteAnnouncement, updateSiteSettings } = useDemo();
  const [activeTab, setActiveTab] = useState<"announcements" | "homepage">("announcements");
  const [editing, setEditing] = useState<Announcement | null>(null);
  const [previewing, setPreviewing] = useState<Announcement | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Homepage settings draft state
  const [settingsDraft, setSettingsDraft] = useState(state.siteSettings);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 4000);
  };

  const handleSaveAnnouncement = (statusOverride?: AnnouncementStatus) => {
    if (!editing || !editing.title.trim()) return;
    const status = statusOverride ?? editing.status;
    const slug =
      editing.slug ||
      editing.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
    const summary =
      editing.summary.trim() ||
      editing.content.replace(/\s+/g, " ").slice(0, 170) +
        (editing.content.length > 170 ? "…" : "");

    upsertAnnouncement({
      ...editing,
      slug,
      summary,
      status,
    });
    setEditing(null);
    showToast(
      status === "published"
        ? `Published "${editing.title}" — now live on the public website!`
        : `Saved "${editing.title}" as ${status}.`
    );
  };

  const handleQuickStatus = (item: Announcement, status: AnnouncementStatus) => {
    upsertAnnouncement({ ...item, status });
    showToast(`Moved "${item.title}" to ${status}.`);
  };

  const handleToggleImportant = (item: Announcement) => {
    upsertAnnouncement({ ...item, important: !item.important });
  };

  const handleSaveHomepage = (e: React.FormEvent) => {
    e.preventDefault();
    updateSiteSettings(settingsDraft);
    showToast("Homepage content updated — view the public website to see your changes live!");
  };

  return (
    <AdminShell
      title="Website Content Management"
      subtitle="Publish announcements and update homepage messaging without touching code or WordPress templates."
      actions={
        <button
          type="button"
          onClick={() => {
            setActiveTab("announcements");
            setEditing(createEmptyAnnouncement());
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-pine-800 hover:bg-pine-900 text-white text-xs font-semibold cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          New Announcement
        </button>
      }
    >
      <div className="space-y-6">
        {toast && (
          <div className="p-3.5 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
              <span>{toast}</span>
            </div>
            <Link
              href="/"
              className="text-xs font-semibold text-emerald-900 underline inline-flex items-center gap-1 shrink-0"
            >
              View Public Site
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}

        {/* Sub-tabs */}
        <div className="inline-flex rounded-md bg-white p-1 border border-stone-200">
          <button
            type="button"
            onClick={() => setActiveTab("announcements")}
            className={`px-4 py-2 rounded text-xs font-semibold cursor-pointer ${
              activeTab === "announcements"
                ? "bg-pine-800 text-white"
                : "text-stone-600 hover:text-stone-900"
            }`}
          >
            Announcements ({state.announcements.length})
          </button>
          <button
            type="button"
            onClick={() => {
              setSettingsDraft(state.siteSettings);
              setActiveTab("homepage");
            }}
            className={`px-4 py-2 rounded text-xs font-semibold cursor-pointer ${
              activeTab === "homepage"
                ? "bg-pine-800 text-white"
                : "text-stone-600 hover:text-stone-900"
            }`}
          >
            Homepage &amp; Notice Banner
          </button>
        </div>

        {activeTab === "announcements" ? (
          <div className="bg-white rounded-md border border-stone-200 overflow-hidden">
            <div className="divide-y divide-stone-200">
              {state.announcements.map((item) => (
                <div
                  key={item.id}
                  className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span
                        className={`px-2 py-0.5 rounded font-semibold uppercase text-[10px] ${
                          item.status === "published"
                            ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                            : item.status === "draft"
                            ? "bg-amber-50 text-amber-800 border border-amber-200"
                            : "bg-stone-100 text-stone-600 border border-stone-200"
                        }`}
                      >
                        {item.status}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-stone-100 text-stone-700">
                        {item.category}
                      </span>
                      {item.important && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-pine-100 text-pine-900 font-semibold">
                          <Pin className="w-3 h-3" />
                          Pinned Important
                        </span>
                      )}
                      {item.featured && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-sand-100 text-sand-700 font-semibold">
                          <Star className="w-3 h-3" />
                          Featured
                        </span>
                      )}
                      <span className="text-stone-400">{item.publishedAt}</span>
                    </div>
                    <h2 className="text-base font-serif font-semibold text-stone-950">
                      {item.title}
                    </h2>
                    <p className="text-xs text-stone-600 line-clamp-2">{item.summary}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleToggleImportant(item)}
                      className={`px-2.5 py-1.5 rounded border text-xs font-medium cursor-pointer ${
                        item.important
                          ? "bg-pine-50 border-pine-300 text-pine-900"
                          : "bg-white border-stone-300 text-stone-700 hover:bg-stone-50"
                      }`}
                      title="Pin as Important"
                    >
                      <Pin className="w-3.5 h-3.5 inline mr-1" />
                      {item.important ? "Pinned" : "Pin"}
                    </button>

                    {item.status !== "published" ? (
                      <button
                        type="button"
                        onClick={() => handleQuickStatus(item, "published")}
                        className="px-2.5 py-1.5 rounded bg-pine-800 hover:bg-pine-900 text-white text-xs font-semibold cursor-pointer"
                      >
                        <Globe className="w-3.5 h-3.5 inline mr-1" />
                        Publish
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleQuickStatus(item, "draft")}
                        className="px-2.5 py-1.5 rounded bg-white hover:bg-stone-50 border border-stone-300 text-stone-700 text-xs font-medium cursor-pointer"
                      >
                        Unpublish
                      </button>
                    )}

                    {item.status !== "archived" && (
                      <button
                        type="button"
                        onClick={() => handleQuickStatus(item, "archived")}
                        className="px-2.5 py-1.5 rounded bg-white hover:bg-stone-50 border border-stone-300 text-stone-700 text-xs font-medium cursor-pointer"
                      >
                        <Archive className="w-3.5 h-3.5 inline mr-1" />
                        Archive
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => setPreviewing(item)}
                      className="p-1.5 rounded border border-stone-300 text-stone-600 hover:text-stone-900 cursor-pointer"
                      aria-label="Preview announcement"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditing(item)}
                      className="p-1.5 rounded border border-stone-300 text-stone-600 hover:text-stone-900 cursor-pointer"
                      aria-label="Edit announcement"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        deleteAnnouncement(item.id);
                        showToast(`Deleted "${item.title}".`);
                      }}
                      className="p-1.5 rounded border border-stone-300 text-red-600 hover:bg-red-50 cursor-pointer"
                      aria-label="Delete announcement"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSaveHomepage}
            className="bg-white rounded-md border border-stone-200 p-6 space-y-5 max-w-3xl"
          >
            <div className="flex items-center gap-2 text-pine-800 border-b border-stone-200 pb-3">
              <FileEdit className="w-4 h-4" />
              <h2 className="text-base font-serif font-semibold text-stone-950">
                Edit Selected Public Website Content
              </h2>
            </div>

            <div className="space-y-4">
              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-stone-900 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settingsDraft.statusBannerEnabled}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, statusBannerEnabled: e.target.checked })
                    }
                    className="rounded border-stone-300"
                  />
                  Show Homepage Top Notice Highlight Bar
                </label>
                <input
                  type="text"
                  value={settingsDraft.statusBannerText}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, statusBannerText: e.target.value })
                  }
                  className="mt-2 w-full px-3 py-2 text-sm border border-stone-300 rounded-md"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Hero Headline
                </label>
                <input
                  type="text"
                  value={settingsDraft.heroTitle}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, heroTitle: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Hero Subtitle
                </label>
                <textarea
                  rows={2}
                  value={settingsDraft.heroSubtitle}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, heroSubtitle: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Welcome Section Heading
                </label>
                <input
                  type="text"
                  value={settingsDraft.welcomeHeading}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, welcomeHeading: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Welcome Community Overview
                </label>
                <textarea
                  rows={4}
                  value={settingsDraft.welcomeText}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, welcomeText: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Next Quarterly Meeting Highlight
                </label>
                <input
                  type="text"
                  value={settingsDraft.nextMeetingHighlight}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, nextMeetingHighlight: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md"
                />
              </div>
            </div>

            <div className="pt-2 flex items-center gap-3">
              <button
                type="submit"
                className="px-5 py-2.5 rounded-md bg-pine-800 hover:bg-pine-900 text-white text-sm font-semibold cursor-pointer"
              >
                Publish Homepage Updates
              </button>
              <Link href="/" className="text-xs font-semibold text-pine-800 hover:underline">
                Preview live homepage →
              </Link>
            </div>
          </form>
        )}
      </div>

      {/* Create / Edit Announcement Modal */}
      {editing && (
        <div
          className="fixed inset-0 z-[60] bg-black/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-lg border border-stone-200 max-w-2xl w-full max-h-[90vh] flex flex-col shadow-xl">
            <div className="px-6 py-4 border-b border-stone-200 flex items-center justify-between">
              <h2 className="text-lg font-serif font-semibold text-stone-950">
                {state.announcements.some((a) => a.id === editing.id)
                  ? "Edit Announcement"
                  : "Create Community Announcement"}
              </h2>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="p-1 text-stone-500 hover:text-stone-900 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">Title *</label>
                <input
                  type="text"
                  value={editing.title}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  placeholder="e.g., Spring Pool Opening & Tag Activation"
                  className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Category
                  </label>
                  <select
                    value={editing.category}
                    onChange={(e) =>
                      setEditing({ ...editing, category: e.target.value as AnnouncementCategory })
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
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Publication Date
                  </label>
                  <input
                    type="date"
                    value={editing.publishedAt}
                    onChange={(e) => setEditing({ ...editing, publishedAt: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Short Summary (shown on homepage)
                </label>
                <input
                  type="text"
                  value={editing.summary}
                  onChange={(e) => setEditing({ ...editing, summary: e.target.value })}
                  placeholder="One or two sentences summarizing the notice"
                  className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Full Announcement Content *
                </label>
                <textarea
                  rows={6}
                  value={editing.content}
                  onChange={(e) => setEditing({ ...editing, content: e.target.value })}
                  placeholder="Write the full neighborhood announcement..."
                  className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md"
                />
              </div>

              <div className="flex flex-wrap gap-5 pt-1">
                <label className="flex items-center gap-2 text-sm text-stone-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editing.important}
                    onChange={(e) => setEditing({ ...editing, important: e.target.checked })}
                  />
                  Pin as Important Notice
                </label>
                <label className="flex items-center gap-2 text-sm text-stone-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editing.featured}
                    onChange={(e) => setEditing({ ...editing, featured: e.target.checked })}
                  />
                  Mark as Featured
                </label>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-stone-200 bg-stone-50 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setPreviewing(editing)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-stone-300 bg-white hover:bg-stone-100 text-xs font-semibold text-stone-800 cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" />
                Preview
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleSaveAnnouncement("draft")}
                  disabled={!editing.title.trim()}
                  className="px-4 py-2 rounded-md border border-stone-300 bg-white hover:bg-stone-100 text-xs font-semibold text-stone-800 disabled:opacity-50 cursor-pointer"
                >
                  Save Draft
                </button>
                <button
                  type="button"
                  onClick={() => handleSaveAnnouncement("published")}
                  disabled={!editing.title.trim()}
                  className="px-4 py-2 rounded-md bg-pine-800 hover:bg-pine-900 text-white text-xs font-semibold disabled:opacity-50 cursor-pointer"
                >
                  Publish to Website
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Preview Modal */}
      {previewing && (
        <div
          className="fixed inset-0 z-[70] bg-black/60 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setPreviewing(null)}
        >
          <div
            className="bg-white rounded-lg border border-stone-200 max-w-xl w-full p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-stone-200 pb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-sand-700">
                Public Website Preview
              </span>
              <button
                type="button"
                onClick={() => setPreviewing(null)}
                className="p-1 text-stone-500 hover:text-stone-900 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div>
              <span className="px-2 py-0.5 rounded bg-stone-100 text-stone-700 text-xs font-medium">
                {previewing.category}
              </span>
              <h3 className="mt-2 text-2xl font-serif font-semibold text-stone-950">
                {previewing.title || "(Untitled Announcement)"}
              </h3>
              <p className="mt-1 text-xs text-stone-500">
                {previewing.publishedAt} · {previewing.author}
              </p>
            </div>
            <div className="text-sm text-stone-700 whitespace-pre-line leading-relaxed max-h-72 overflow-y-auto border-t border-stone-100 pt-4">
              {previewing.content || "(No content entered yet)"}
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
