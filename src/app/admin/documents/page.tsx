"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Plus,
  Globe,
  Lock,
  Edit3,
  Archive,
  RefreshCw,
  CheckCircle2,
  X,
  ExternalLink,
} from "lucide-react";
import { AdminShell } from "@/components/AdminShell";
import { useDemo } from "@/lib/store";
import type { CommunityDocument, DocumentCategory } from "@/lib/types";

const CATEGORIES: DocumentCategory[] = [
  "Governing Documents",
  "Policies & Guidelines",
  "Meeting Minutes",
  "Architectural Forms",
  "Gate Access Forms",
  "Pool Forms",
  "Other Resident Resources",
];

function createEmptyDoc(): CommunityDocument {
  return {
    id: `doc-${Date.now()}`,
    title: "",
    category: "Other Resident Resources",
    description: "",
    visibility: "public",
    version: "v1.0",
    updatedAt: new Date().toISOString().slice(0, 10),
    fileSize: "Sample Preview",
    fileType: "PDF (Demo)",
    isSample: true,
    archived: false,
    samplePreviewContent:
      "DEMONSTRATION SAMPLE DOCUMENT\n\nAdded via the Board Administration Portal. In production, uploading a PDF stores the file in cloud document storage with version history.",
  };
}

export default function AdminDocumentsPage() {
  const { state, upsertDocument } = useDemo();
  const [editing, setEditing] = useState<CommunityDocument | null>(null);
  const [showArchived, setShowArchived] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 4000);
  };

  const visibleDocs = state.documents.filter((d) => (showArchived ? d.archived : !d.archived));

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.title.trim()) return;
    upsertDocument({
      ...editing,
      updatedAt: new Date().toISOString().slice(0, 10),
    });
    showToast(`Saved "${editing.title}" — reflected in the public Documents library.`);
    setEditing(null);
  };

  const handleToggleVisibility = (doc: CommunityDocument) => {
    const nextVis = doc.visibility === "public" ? "resident" : "public";
    upsertDocument({ ...doc, visibility: nextVis });
    showToast(`Changed "${doc.title}" visibility to ${nextVis === "public" ? "Public" : "Resident-Restricted"}.`);
  };

  const handleReplaceVersion = (doc: CommunityDocument) => {
    const match = doc.version.match(/(\d+)$/);
    const nextNum = match ? Number(match[1]) + 1 : 2;
    const nextVersion = match ? doc.version.replace(/\d+$/, String(nextNum)) : `${doc.version}.1`;
    upsertDocument({
      ...doc,
      version: nextVersion,
      updatedAt: new Date().toISOString().slice(0, 10),
    });
    showToast(`Simulated new version upload for "${doc.title}" (${nextVersion}).`);
  };

  const handleToggleArchive = (doc: CommunityDocument) => {
    upsertDocument({ ...doc, archived: !doc.archived });
    showToast(`${doc.archived ? "Restored" : "Archived"} "${doc.title}".`);
  };

  return (
    <AdminShell
      title="Document & Form Management"
      subtitle="Organize forms, replace versions, and control Public vs. Resident-Restricted visibility."
      actions={
        <button
          type="button"
          onClick={() => setEditing(createEmptyDoc())}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-pine-800 hover:bg-pine-900 text-white text-xs font-semibold cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Sample Document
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
              href="/documents"
              className="text-xs font-semibold underline inline-flex items-center gap-1 shrink-0"
            >
              View Public Library
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}

        <div className="inline-flex rounded-md bg-white p-1 border border-stone-200">
          <button
            type="button"
            onClick={() => setShowArchived(false)}
            className={`px-4 py-1.5 rounded text-xs font-semibold cursor-pointer ${
              !showArchived ? "bg-pine-800 text-white" : "text-stone-600 hover:text-stone-900"
            }`}
          >
            Active ({state.documents.filter((d) => !d.archived).length})
          </button>
          <button
            type="button"
            onClick={() => setShowArchived(true)}
            className={`px-4 py-1.5 rounded text-xs font-semibold cursor-pointer ${
              showArchived ? "bg-pine-800 text-white" : "text-stone-600 hover:text-stone-900"
            }`}
          >
            Archived ({state.documents.filter((d) => d.archived).length})
          </button>
        </div>

        <div className="bg-white rounded-md border border-stone-200 divide-y divide-stone-200">
          {visibleDocs.length === 0 ? (
            <div className="p-10 text-center text-sm text-stone-500">
              No documents in this view.
            </div>
          ) : (
            visibleDocs.map((doc) => (
              <div
                key={doc.id}
                className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="px-2 py-0.5 rounded bg-stone-100 text-stone-700 font-medium">
                      {doc.category}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded font-semibold ${
                        doc.visibility === "public"
                          ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                          : "bg-amber-50 text-amber-900 border border-amber-200"
                      }`}
                    >
                      {doc.visibility === "public" ? (
                        <Globe className="w-3 h-3" />
                      ) : (
                        <Lock className="w-3 h-3" />
                      )}
                      {doc.visibility === "public" ? "Public" : "Resident-Restricted"}
                    </span>
                    <span className="text-stone-400">
                      {doc.version} · Updated {doc.updatedAt}
                    </span>
                  </div>
                  <h2 className="text-base font-serif font-semibold text-stone-950">{doc.title}</h2>
                  <p className="text-xs text-stone-600">{doc.description}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleToggleVisibility(doc)}
                    className="px-2.5 py-1.5 rounded border border-stone-300 bg-white hover:bg-stone-50 text-xs font-medium text-stone-800 cursor-pointer"
                  >
                    Switch to {doc.visibility === "public" ? "Resident-Only" : "Public"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleReplaceVersion(doc)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-stone-300 bg-white hover:bg-stone-50 text-xs font-medium text-stone-800 cursor-pointer"
                    title="Simulate uploading a newer document version"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    New Version
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditing({ ...doc })}
                    className="p-1.5 rounded border border-stone-300 text-stone-600 hover:text-stone-900 cursor-pointer"
                    aria-label="Edit document details"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleArchive(doc)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-stone-300 text-xs font-medium text-stone-700 hover:bg-stone-50 cursor-pointer"
                  >
                    <Archive className="w-3.5 h-3.5" />
                    {doc.archived ? "Restore" : "Archive"}
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Add / Edit Document Modal */}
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
                {state.documents.some((d) => d.id === editing.id)
                  ? "Edit Document Details"
                  : "Add Sample Document (Simulated Upload)"}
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
                  Document Title *
                </label>
                <input
                  type="text"
                  required
                  value={editing.title}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  placeholder="e.g., 2027 Annual Budget Summary (Sample)"
                  className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">Category</label>
                  <select
                    value={editing.category}
                    onChange={(e) =>
                      setEditing({ ...editing, category: e.target.value as DocumentCategory })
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
                    Visibility
                  </label>
                  <select
                    value={editing.visibility}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        visibility: e.target.value as "public" | "resident",
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md bg-white"
                  >
                    <option value="public">Public (Anyone)</option>
                    <option value="resident">Resident-Restricted</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">Version</label>
                <input
                  type="text"
                  value={editing.version}
                  onChange={(e) => setEditing({ ...editing, version: e.target.value })}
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
                  placeholder="Briefly explain what residents use this document for..."
                  className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md"
                />
              </div>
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
                Save Document
              </button>
            </div>
          </form>
        </div>
      )}
    </AdminShell>
  );
}
