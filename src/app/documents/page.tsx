"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
  Search,
  FileDown,
  Lock,
  Globe,
  Eye,
  X,
  FolderOpen,
  ShieldCheck,
} from "lucide-react";
import { PublicShell } from "@/components/PublicShell";
import { useDemo } from "@/lib/store";
import type { CommunityDocument, DocumentCategory } from "@/lib/types";

const CATEGORIES: ("All" | DocumentCategory)[] = [
  "All",
  "Governing Documents",
  "Policies & Guidelines",
  "Meeting Minutes",
  "Architectural Forms",
  "Gate Access Forms",
  "Pool Forms",
  "Other Resident Resources",
];

export default function DocumentsPage() {
  const { state } = useDemo();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<"All" | DocumentCategory>("All");
  const [visibilityFilter, setVisibilityFilter] = useState<"all" | "public" | "resident">("all");
  const [previewDoc, setPreviewDoc] = useState<CommunityDocument | null>(null);

  const docs = useMemo(() => {
    return state.documents
      .filter((d) => !d.archived)
      .filter((d) => (category === "All" ? true : d.category === category))
      .filter((d) => (visibilityFilter === "all" ? true : d.visibility === visibilityFilter))
      .filter((d) => {
        if (!search.trim()) return true;
        const q = search.toLowerCase();
        return (
          d.title.toLowerCase().includes(q) ||
          d.description.toLowerCase().includes(q) ||
          d.category.toLowerCase().includes(q)
        );
      });
  }, [state.documents, category, visibilityFilter, search]);

  return (
    <PublicShell>
      <section className="bg-white border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-sand-700">
                Searchable Library
              </p>
              <h1 className="mt-1 text-3xl sm:text-4xl font-serif font-semibold text-stone-950">
                Documents &amp; Forms
              </h1>
              <p className="mt-2 text-sm sm:text-base text-stone-600 max-w-2xl">
                Official public TRACC forms alongside clearly classified resident-restricted
                governing records and meeting minutes.
              </p>
            </div>
            <Link
              href="/admin/documents"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-pine-50 hover:bg-pine-100 text-pine-900 border border-pine-200 text-xs font-semibold self-start md:self-auto"
            >
              <FolderOpen className="w-3.5 h-3.5" />
              Manage Documents (Board Demo)
            </Link>
          </div>

          {/* Filters */}
          <div className="mt-7 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
            <div className="inline-flex rounded-md bg-stone-100 p-1 border border-stone-200 self-start">
              {(
                [
                  { id: "all", label: "All Documents" },
                  { id: "public", label: "Public" },
                  { id: "resident", label: "Resident-Restricted" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setVisibilityFilter(tab.id)}
                  className={`px-3 py-1.5 rounded text-xs font-semibold cursor-pointer ${
                    visibilityFilter === tab.id
                      ? "bg-white text-pine-900 shadow-xs"
                      : "text-stone-600 hover:text-stone-900"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="relative flex-1 sm:max-w-xs">
              <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search forms & documents..."
                aria-label="Search forms and documents"
                className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-stone-300 rounded-md focus:outline-none focus:border-pine-700"
              />
            </div>
          </div>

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

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-8 p-4 rounded-md bg-pine-50 border border-pine-100 flex items-start gap-2.5 text-xs text-pine-950 leading-relaxed">
            <ShieldCheck className="w-4 h-4 text-pine-800 shrink-0 mt-0.5" />
            <div>
              <strong>Proposed Simplified Public Access (No Universal Shared Password):</strong>{" "}
              Recorded governing documents—CC&amp;Rs, Deed Restrictions, Bylaws, Recorded Amendments,
              Recorded HOA Policies, Architectural Guidelines, Community Rules, and blank forms—are
              proposed to be <strong>publicly accessible without login</strong> as a usability
              improvement (supported by Texas Property Code §§ 202.006 &amp; 207.006 for recorded
              dedicatory instruments). Sensitive records (resident contacts, individual financial
              accounts, violation/enforcement records, submitted homeowner requests, gate
              credentials, and confidential admin files) remain strictly restricted.
            </div>
          </div>
          <div className="lg:col-span-4 p-4 rounded-md bg-sand-50 border border-sand-200 flex flex-col justify-between gap-2 text-xs">
            <div>
              <strong className="text-stone-950">Need to submit a request?</strong>
              <p className="text-stone-600 mt-0.5">
                Skip printing &amp; scanning—submit Gate, Pool, ARC, and Contact updates directly
                online.
              </p>
            </div>
            <Link
              href="/services"
              className="inline-flex items-center justify-center px-3 py-2 rounded bg-pine-800 hover:bg-pine-900 text-white font-semibold"
            >
              Open Resident Services →
            </Link>
          </div>
        </div>

        {docs.length === 0 ? (
          <div className="bg-white rounded-md border border-stone-200 p-10 text-center text-sm text-stone-500">
            No documents match your search or filter.
          </div>
        ) : (
          <div className="bg-white rounded-md border border-stone-200 divide-y divide-stone-200">
            {docs.map((doc) => (
              <div
                key={doc.id}
                className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-stone-50/70 transition-colors"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="px-2 py-0.5 rounded bg-stone-100 text-stone-700 font-medium">
                      {doc.category}
                    </span>
                    {doc.visibility === "public" ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 font-medium">
                        <Globe className="w-3 h-3" />
                        Public
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-50 text-amber-900 border border-amber-200 font-medium">
                        <Lock className="w-3 h-3" />
                        Resident-Restricted
                      </span>
                    )}
                    {doc.isSample && (
                      <span className="px-2 py-0.5 rounded bg-sand-50 text-sand-700 border border-sand-200">
                        Sample Document
                      </span>
                    )}
                  </div>
                  <h2 className="text-base font-serif font-semibold text-stone-950">{doc.title}</h2>
                  <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                    {doc.description}
                  </p>
                  <div className="text-xs text-stone-500">
                    Version {doc.version} · Updated {doc.updatedAt} · {doc.fileType} ({doc.fileSize})
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {doc.fileUrl ? (
                    <a
                      href={doc.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-pine-800 hover:bg-pine-900 text-white text-xs font-semibold transition-colors"
                    >
                      <FileDown className="w-4 h-4" />
                      Download PDF
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setPreviewDoc(doc)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-white hover:bg-stone-100 text-stone-800 border border-stone-300 text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <Eye className="w-4 h-4" />
                      View Sample
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Sample Document Preview Modal */}
      {previewDoc && (
        <div
          className="fixed inset-0 z-[60] bg-black/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setPreviewDoc(null)}
        >
          <div
            className="bg-white rounded-lg border border-stone-200 max-w-xl w-full p-6 shadow-xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-xs font-semibold text-sand-700">{previewDoc.category}</span>
                <h3 className="text-lg font-serif font-semibold text-stone-950">
                  {previewDoc.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPreviewDoc(null)}
                className="p-1 text-stone-500 hover:text-stone-900 cursor-pointer"
                aria-label="Close document preview"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 rounded-md bg-stone-50 border border-stone-200 text-xs sm:text-sm text-stone-700 whitespace-pre-line font-mono leading-relaxed max-h-80 overflow-y-auto">
              {previewDoc.samplePreviewContent ||
                "Sample demonstration document preview. No private HOA records are included in this prototype."}
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setPreviewDoc(null)}
                className="px-4 py-2 rounded-md bg-pine-800 hover:bg-pine-900 text-white text-sm font-medium cursor-pointer"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}
    </PublicShell>
  );
}
