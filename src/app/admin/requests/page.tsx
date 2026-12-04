"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
  Search,
  Inbox,
  Mail,
  Paperclip,
  MessageSquarePlus,
  CheckCircle2,
  FileDown,
  Clock,
  Settings2,
  X,
  ExternalLink,
} from "lucide-react";
import { AdminShell } from "@/components/AdminShell";
import { useDemo } from "@/lib/store";
import { downloadRequestSummaryPdf } from "@/lib/pdf-generator";
import type {
  ResidentRequest,
  ResidentRequestStatus,
  ResidentRequestType,
} from "@/lib/types";

const STATUS_OPTIONS: ResidentRequestStatus[] = [
  "New",
  "Under Review",
  "Additional Information Required",
  "Approved",
  "Declined",
  "Completed",
];

const TYPE_OPTIONS: { id: "all" | ResidentRequestType; label: string }[] = [
  { id: "all", label: "All Request Types" },
  { id: "gate_remote", label: "Gate Remote Request" },
  { id: "gate_access", label: "Gate Access Change" },
  { id: "pool_card", label: "Pool Access Card & Waiver" },
  { id: "pool_reservation", label: "Pool Reservation Request" },
  { id: "arc_modification", label: "Architectural Modification (ARC)" },
  { id: "homeowner_info", label: "Homeowner Information Update" },
];

const ASSIGNEE_OPTIONS = [
  "Unassigned",
  "Josh Riche (Gate Committee)",
  "Don Emery (Vice President)",
  "Rick Fisher (Treasurer)",
  "Steven Schaefer (Pool Committee)",
  "Judy Fehnel (Communications)",
  "Architectural Review Committee (ARC)",
];

const STATUS_COLORS: Record<ResidentRequestStatus, string> = {
  New: "bg-sky-50 text-sky-900 border-sky-200",
  "Under Review": "bg-amber-50 text-amber-900 border-amber-200",
  "Additional Information Required": "bg-orange-50 text-orange-900 border-orange-200",
  Approved: "bg-emerald-50 text-emerald-900 border-emerald-200",
  Declined: "bg-red-50 text-red-800 border-red-200",
  Completed: "bg-stone-100 text-stone-700 border-stone-300",
};

export default function AdminResidentRequestsPage() {
  const { state, updateResidentRequest, addRequestNote, updateEmailRouting } = useDemo();
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | ResidentRequestType>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | ResidentRequestStatus>("all");
  const [dateFilter, setDateFilter] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [noteInput, setNoteInput] = useState("");
  const [emailTab, setEmailTab] = useState<"board" | "homeowner">("board");
  const [routingOpen, setRoutingOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const filtered = useMemo(() => {
    return state.residentRequests
      .filter((r) => (typeFilter === "all" ? true : r.type === typeFilter))
      .filter((r) => (statusFilter === "all" ? true : r.status === statusFilter))
      .filter((r) => (!dateFilter ? true : r.submittedAt.slice(0, 10) === dateFilter))
      .filter((r) => {
        if (!search.trim()) return true;
        const q = search.toLowerCase();
        return (
          r.referenceNumber.toLowerCase().includes(q) ||
          r.homeownerName.toLowerCase().includes(q) ||
          r.propertyAddress.toLowerCase().includes(q) ||
          r.summary.toLowerCase().includes(q)
        );
      });
  }, [state.residentRequests, typeFilter, statusFilter, dateFilter, search]);

  const selected: ResidentRequest | null =
    state.residentRequests.find((r) => r.id === selectedId) || null;

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected || !noteInput.trim()) return;
    addRequestNote(selected.id, noteInput.trim());
    setNoteInput("");
    showToast(`Added internal note to ${selected.referenceNumber}.`);
  };

  return (
    <AdminShell
      title="Resident Requests Queue"
      subtitle="Centralized board & committee review queue for digital gate, pool, architectural, and homeowner update requests."
      actions={
        <>
          <button
            type="button"
            onClick={() => setRoutingOpen((p) => !p)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-white hover:bg-stone-100 text-stone-800 border border-stone-300 text-xs font-semibold cursor-pointer"
          >
            <Settings2 className="w-3.5 h-3.5" />
            Email Routing
          </button>
          <Link
            href="/services"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-pine-800 hover:bg-pine-900 text-white text-xs font-semibold"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            Test Public Forms
          </Link>
        </>
      }
    >
      <div className="space-y-5">
        {toast && (
          <div className="p-3.5 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>{toast}</span>
          </div>
        )}

        {/* Configurable Email Routing Drawer */}
        {routingOpen && (
          <div className="bg-white rounded-md border border-stone-200 p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-stone-200 pb-3">
              <div>
                <h2 className="text-base font-serif font-semibold text-stone-950">
                  Configurable Production Email Routing (Simulated)
                </h2>
                <p className="text-xs text-stone-600 mt-0.5">
                  Designed for server-side Yahoo SMTP (or an alternative provider). No real emails
                  are sent in this demo.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setRoutingOpen(false)}
                className="p-1 text-stone-500 hover:text-stone-900 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-3.5 rounded bg-stone-50 border border-stone-200">
                <div className="font-semibold text-stone-800">General Resident Requests Destination</div>
                <div className="mt-1 font-mono text-pine-900 font-semibold">
                  {state.emailRouting.generalDestination}
                </div>
                <p className="mt-1 text-stone-500">
                  Receives Gate Remote, Gate Access, Pool Card, Pool Reservation, and Homeowner Info
                  updates.
                </p>
              </div>
              <div className="p-3.5 rounded bg-stone-50 border border-stone-200 space-y-2">
                <label className="block font-semibold text-stone-800">
                  Architectural Modification (ARC) Destination
                </label>
                <select
                  value={state.emailRouting.arcDestination}
                  onChange={(e) => {
                    updateEmailRouting({
                      ...state.emailRouting,
                      arcDestination: e.target.value as
                        | "TRACC_ARC@yahoo.com"
                        | "reserveatcypresscreek@yahoo.com",
                    });
                    showToast(`Updated ARC routing destination to ${e.target.value}.`);
                  }}
                  className="w-full px-3 py-1.5 rounded border border-stone-300 bg-white font-mono text-xs"
                >
                  <option value="TRACC_ARC@yahoo.com">
                    TRACC_ARC@yahoo.com (Original ARC PDF address)
                  </option>
                  <option value="reserveatcypresscreek@yahoo.com">
                    reserveatcypresscreek@yahoo.com (Primary HOA mailbox)
                  </option>
                </select>
                <p className="text-stone-500">
                  Configurable so the Board can decide whether ARC requests route to the dedicated
                  ARC inbox or primary HOA mailbox.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Filter Bar */}
        <div className="bg-white rounded-md border border-stone-200 p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search ref #, homeowner, street..."
              className="w-full pl-9 pr-3 py-2 text-xs border border-stone-300 rounded-md"
            />
          </div>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as "all" | ResidentRequestType)}
            aria-label="Filter by request type"
            className="px-3 py-2 text-xs border border-stone-300 rounded-md bg-white"
          >
            {TYPE_OPTIONS.map((t) => (
              <option key={t.id} value={t.id}>
                {t.label}
              </option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as "all" | ResidentRequestStatus)}
            aria-label="Filter by status"
            className="px-3 py-2 text-xs border border-stone-300 rounded-md bg-white"
          >
            <option value="all">All Statuses</option>
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            aria-label="Filter by submission date"
            className="px-3 py-2 text-xs border border-stone-300 rounded-md bg-white"
          />
        </div>

        {/* Queue Table */}
        <div className="bg-white rounded-md border border-stone-200 overflow-hidden">
          {filtered.length === 0 ? (
            <div className="p-10 text-center text-sm text-stone-500">
              No resident requests match your current filters.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-stone-50 border-b border-stone-200 text-xs text-stone-600 uppercase">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Reference &amp; Type</th>
                    <th className="px-4 py-3 font-semibold">Homeowner &amp; Property</th>
                    <th className="px-4 py-3 font-semibold">Assigned To</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 font-semibold">Submitted</th>
                    <th className="px-4 py-3 font-semibold text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-200">
                  {filtered.map((req) => (
                    <tr key={req.id} className="hover:bg-stone-50/80">
                      <td className="px-4 py-3.5">
                        <div className="font-mono text-xs font-bold text-pine-900">
                          {req.referenceNumber}
                        </div>
                        <div className="text-xs font-semibold text-stone-900 mt-0.5">
                          {req.typeLabel}
                        </div>
                        <div className="text-[11px] text-stone-500 line-clamp-1">{req.summary}</div>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="font-medium text-stone-950">{req.homeownerName}</div>
                        <div className="text-xs text-stone-600">{req.propertyAddress}</div>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-stone-700">{req.assignedTo}</td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-block px-2 py-0.5 rounded border text-[11px] font-semibold whitespace-nowrap ${
                            STATUS_COLORS[req.status]
                          }`}
                        >
                          {req.status}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-stone-500 whitespace-nowrap">
                        {req.submittedAt.slice(0, 10)}
                      </td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setSelectedId(req.id)}
                          className="px-3 py-1.5 rounded bg-pine-800 hover:bg-pine-900 text-white text-xs font-semibold cursor-pointer"
                        >
                          Review
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Request Detail Review Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-[60] bg-black/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedId(null)}
        >
          <div
            className="bg-white rounded-lg border border-stone-200 max-w-4xl w-full max-h-[92vh] flex flex-col shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="px-6 py-4 bg-stone-50 border-b border-stone-200 flex items-start justify-between gap-4 rounded-t-lg">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-pine-100 text-pine-900">
                    {selected.referenceNumber}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded border text-xs font-semibold ${
                      STATUS_COLORS[selected.status]
                    }`}
                  >
                    {selected.status}
                  </span>
                </div>
                <h2 className="mt-1 text-lg font-serif font-semibold text-stone-950">
                  {selected.typeLabel} — {selected.propertyAddress}
                </h2>
                <p className="text-xs text-stone-500">
                  {selected.homeownerName} · {selected.email} · {selected.phone}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedId(null)}
                className="p-1 text-stone-500 hover:text-stone-900 cursor-pointer"
                aria-label="Close request details"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body */}
            <div className="p-6 overflow-y-auto space-y-6">
              {/* Workflow Controls */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-md bg-pine-50/70 border border-pine-100">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Administrative Status
                  </label>
                  <select
                    value={selected.status}
                    onChange={(e) => {
                      updateResidentRequest(selected.id, {
                        status: e.target.value as ResidentRequestStatus,
                      });
                      showToast(`Updated ${selected.referenceNumber} status to ${e.target.value}.`);
                    }}
                    className="w-full px-3 py-2 text-xs border border-stone-300 rounded-md bg-white font-semibold"
                  >
                    {STATUS_OPTIONS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Assigned Board Member / Committee
                  </label>
                  <select
                    value={selected.assignedTo}
                    onChange={(e) => {
                      updateResidentRequest(selected.id, { assignedTo: e.target.value });
                      showToast(`Assigned ${selected.referenceNumber} to ${e.target.value}.`);
                    }}
                    className="w-full px-3 py-2 text-xs border border-stone-300 rounded-md bg-white"
                  >
                    {ASSIGNEE_OPTIONS.map((a) => (
                      <option key={a} value={a}>
                        {a}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Submitted Details */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-serif font-semibold text-stone-950 flex items-center gap-1.5">
                    <Inbox className="w-4 h-4 text-pine-800" />
                    Submitted Request Information
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      downloadRequestSummaryPdf({
                        referenceNumber: selected.referenceNumber,
                        title: selected.typeLabel,
                        submittedAt: selected.submittedAt,
                        homeownerName: selected.homeownerName,
                        propertyAddress: selected.propertyAddress,
                        email: selected.email,
                        phone: selected.phone,
                        routedTo: selected.boardEmailPreview.to,
                        details: selected.details,
                        attachments: selected.attachments.map(
                          (a) => `${a.category}: ${a.fileName} (${a.fileSize})`
                        ),
                      })
                    }
                    className="inline-flex items-center gap-1 text-xs font-semibold text-pine-800 hover:underline cursor-pointer"
                  >
                    <FileDown className="w-3.5 h-3.5" />
                    Download PDF Summary
                  </button>
                </div>
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  {Object.entries(selected.details).map(([k, v]) => (
                    <div key={k} className="p-3 rounded bg-stone-50 border border-stone-200">
                      <dt className="font-semibold text-stone-500">{k}</dt>
                      <dd className="mt-0.5 text-stone-900 whitespace-pre-line">{v}</dd>
                    </div>
                  ))}
                </dl>
              </div>

              {/* HOA Office Use Only Fields */}
              {selected.hoaOfficeFields && (
                <div className="space-y-2">
                  <h3 className="text-sm font-serif font-semibold text-stone-950">
                    HOA Office Use Only Fields (Preserved from Original Form)
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {Object.entries(selected.hoaOfficeFields).map(([k, v]) => (
                      <div key={k}>
                        <label className="block text-[11px] font-semibold text-stone-600 mb-1">
                          {k}
                        </label>
                        <input
                          type="text"
                          defaultValue={v}
                          onBlur={(e) => {
                            if (e.target.value !== v) {
                              updateResidentRequest(selected.id, {
                                hoaOfficeFields: {
                                  ...selected.hoaOfficeFields,
                                  [k]: e.target.value,
                                },
                              });
                              showToast(`Updated "${k}" on ${selected.referenceNumber}.`);
                            }
                          }}
                          className="w-full px-2.5 py-1.5 text-xs border border-stone-300 rounded bg-white"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Simulated Attachments */}
              {selected.attachments.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-sm font-serif font-semibold text-stone-950 flex items-center gap-1.5">
                    <Paperclip className="w-4 h-4 text-pine-800" />
                    Simulated Attachments ({selected.attachments.length})
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {selected.attachments.map((att) => (
                      <span
                        key={att.id}
                        className="px-3 py-1.5 rounded bg-stone-100 border border-stone-200 text-xs text-stone-800"
                      >
                        <strong>{att.category}:</strong> {att.fileName} ({att.fileSize})
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Email Notification Preview */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-serif font-semibold text-stone-950 flex items-center gap-1.5">
                    <Mail className="w-4 h-4 text-pine-800" />
                    Simulated Email Notification Preview
                  </h3>
                  <div className="inline-flex rounded bg-stone-100 p-0.5 text-xs">
                    <button
                      type="button"
                      onClick={() => setEmailTab("board")}
                      className={`px-2.5 py-1 rounded font-semibold cursor-pointer ${
                        emailTab === "board" ? "bg-white text-pine-900 shadow-xs" : "text-stone-600"
                      }`}
                    >
                      Board Notification
                    </button>
                    <button
                      type="button"
                      onClick={() => setEmailTab("homeowner")}
                      className={`px-2.5 py-1 rounded font-semibold cursor-pointer ${
                        emailTab === "homeowner"
                          ? "bg-white text-pine-900 shadow-xs"
                          : "text-stone-600"
                      }`}
                    >
                      Homeowner Receipt
                    </button>
                  </div>
                </div>
                {(() => {
                  const em =
                    emailTab === "board"
                      ? selected.boardEmailPreview
                      : selected.homeownerEmailPreview;
                  return (
                    <div className="p-3.5 rounded bg-stone-50 border border-stone-200 text-xs space-y-2">
                      <div className="text-stone-700">
                        <strong>To:</strong> {em.to} · <strong>Reply-To:</strong> {em.replyTo || "—"}
                        <br />
                        <strong>Subject:</strong> {em.subject}
                      </div>
                      <pre className="whitespace-pre-wrap font-sans text-stone-800 leading-relaxed max-h-48 overflow-y-auto pt-2 border-t border-stone-200">
                        {em.body}
                      </pre>
                    </div>
                  );
                })()}
              </div>

              {/* Internal Notes + Activity History */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-3">
                  <h3 className="text-sm font-serif font-semibold text-stone-950 flex items-center gap-1.5">
                    <MessageSquarePlus className="w-4 h-4 text-pine-800" />
                    Internal Board Notes ({selected.internalNotes.length})
                  </h3>
                  <form onSubmit={handleAddNote} className="flex gap-2">
                    <input
                      type="text"
                      value={noteInput}
                      onChange={(e) => setNoteInput(e.target.value)}
                      placeholder="Add an internal review note..."
                      className="flex-1 px-3 py-1.5 text-xs border border-stone-300 rounded-md"
                    />
                    <button
                      type="submit"
                      className="px-3 py-1.5 rounded-md bg-pine-800 hover:bg-pine-900 text-white text-xs font-semibold cursor-pointer"
                    >
                      Add
                    </button>
                  </form>
                  <div className="space-y-2 max-h-44 overflow-y-auto">
                    {selected.internalNotes.length === 0 ? (
                      <p className="text-xs text-stone-500">No internal notes yet.</p>
                    ) : (
                      selected.internalNotes.map((n) => (
                        <div
                          key={n.id}
                          className="p-2.5 rounded bg-sand-50 border border-sand-200 text-xs"
                        >
                          <div className="font-semibold text-stone-800">{n.author}</div>
                          <div className="text-stone-700 mt-0.5">{n.text}</div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div className="space-y-3">
                  <h3 className="text-sm font-serif font-semibold text-stone-950 flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-pine-800" />
                    Activity History
                  </h3>
                  <ul className="space-y-2 max-h-56 overflow-y-auto text-xs">
                    {selected.activityHistory.map((act) => (
                      <li
                        key={act.id}
                        className="p-2.5 rounded bg-stone-50 border border-stone-200"
                      >
                        <div className="font-semibold text-stone-800">{act.summary}</div>
                        <div className="text-[11px] text-stone-500 mt-0.5">
                          {act.actor} · {new Date(act.timestamp).toLocaleString()}
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
