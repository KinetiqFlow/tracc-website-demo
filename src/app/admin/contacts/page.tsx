"use client";

import React, { useState, useMemo } from "react";
import {
  Search,
  Plus,
  Upload,
  AlertCircle,
  Copy,
  MailWarning,
  Edit3,
  Trash2,
  CheckCircle2,
  X,
} from "lucide-react";
import { AdminShell } from "@/components/AdminShell";
import { useDemo } from "@/lib/store";
import type { ContactDeliveryStatus, PropertyRecord, ResidentContact, ResidentRole } from "@/lib/types";

const SAMPLE_CSV = `address,name,email,role
14222 Cypress Reserve Dr,Morgan Ellis,morgan.ellis.demo@example.com,Homeowner
14258 Cypress Reserve Dr,Taylor Brooks,taylor.brooks.demo@example.com,Homeowner
14310 Timber Creek Ln,Jordan Rivera,shared.household.demo@example.com,Tenant
14999 Unknown St,Invalid Row,not-an-email,Homeowner`;

const makeContactId = () => `cnt-${Math.random().toString(36).slice(2, 10)}`;

export default function AdminContactsPage() {
  const { state, upsertPropertyContact, deletePropertyContact, importDemoContacts } = useDemo();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<
    "all" | "missing" | "homeowners" | "tenants" | "duplicates" | "bounced"
  >("all");
  const [page, setPage] = useState(1);
  const pageSize = 20;

  // Edit / Add Contact modal
  const [modalProperty, setModalProperty] = useState<PropertyRecord | null>(null);
  const [editingContact, setEditingContact] = useState<ResidentContact | null>(null);

  // CSV Import modal
  const [csvOpen, setCsvOpen] = useState(false);
  const [csvText, setCsvText] = useState(SAMPLE_CSV);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 4000);
  };

  // Detect duplicate emails across all properties
  const duplicateEmails = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of state.properties) {
      for (const c of p.contacts) {
        const key = c.email.trim().toLowerCase();
        if (!key) continue;
        counts.set(key, (counts.get(key) || 0) + 1);
      }
    }
    return new Set(Array.from(counts.entries()).filter(([, n]) => n > 1).map(([k]) => k));
  }, [state.properties]);

  const stats = useMemo(() => {
    let missing = 0;
    let bounced = 0;
    let totalContacts = 0;
    let duplicateProps = 0;
    for (const p of state.properties) {
      if (p.contacts.length === 0) missing++;
      totalContacts += p.contacts.length;
      if (p.contacts.some((c) => c.status === "bounced")) bounced++;
      if (p.contacts.some((c) => duplicateEmails.has(c.email.trim().toLowerCase())))
        duplicateProps++;
    }
    return { missing, bounced, totalContacts, duplicateProps };
  }, [state.properties, duplicateEmails]);

  const filteredProperties = useMemo(() => {
    return state.properties
      .filter((p) => {
        if (filter === "missing") return p.contacts.length === 0;
        if (filter === "homeowners") return p.contacts.some((c) => c.role === "Homeowner");
        if (filter === "tenants") return p.contacts.some((c) => c.role === "Tenant");
        if (filter === "bounced") return p.contacts.some((c) => c.status === "bounced");
        if (filter === "duplicates")
          return p.contacts.some((c) => duplicateEmails.has(c.email.trim().toLowerCase()));
        return true;
      })
      .filter((p) => {
        if (!search.trim()) return true;
        const q = search.toLowerCase();
        return (
          p.address.toLowerCase().includes(q) ||
          p.lotNumber.toLowerCase().includes(q) ||
          p.contacts.some(
            (c) => c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q)
          )
        );
      });
  }, [state.properties, filter, search, duplicateEmails]);

  const totalPages = Math.max(1, Math.ceil(filteredProperties.length / pageSize));
  const pagedProperties = filteredProperties.slice((page - 1) * pageSize, page * pageSize);

  const openAddContact = (prop: PropertyRecord) => {
    setModalProperty(prop);
    setEditingContact({
      id: makeContactId(),
      name: "",
      email: "",
      phone: "",
      role: "Homeowner",
      isPrimary: prop.contacts.length === 0,
      status: "active",
      emailOptIn: true,
    });
  };

  const openEditContact = (prop: PropertyRecord, contact: ResidentContact) => {
    setModalProperty(prop);
    setEditingContact({ ...contact });
  };

  const handleSaveContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!modalProperty || !editingContact || !editingContact.name.trim() || !editingContact.email.trim())
      return;
    upsertPropertyContact(modalProperty.id, {
      ...editingContact,
      name: editingContact.name.trim(),
      email: editingContact.email.trim().toLowerCase(),
    });
    showToast(`Saved contact ${editingContact.name} for ${modalProperty.address}.`);
    setModalProperty(null);
    setEditingContact(null);
  };

  // Parse & validate sample CSV
  const parsedCsv = useMemo(() => {
    const lines = csvText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length <= 1) return [];
    const existingAddresses = new Set(state.properties.map((p) => p.address.toLowerCase()));
    const existingEmails = new Set(
      state.properties.flatMap((p) => p.contacts.map((c) => c.email.toLowerCase()))
    );

    return lines.slice(1).map((line, i) => {
      const [address = "", name = "", email = "", roleRaw = "Homeowner"] = line
        .split(",")
        .map((s) => s.trim());
      const role: ResidentRole = roleRaw.toLowerCase() === "tenant" ? "Tenant" : "Homeowner";
      const issues: string[] = [];
      if (!existingAddresses.has(address.toLowerCase())) issues.push("Address not in TRACC roster");
      if (!email.includes("@") || !email.includes(".")) issues.push("Invalid email format");
      if (existingEmails.has(email.toLowerCase())) issues.push("Duplicate email already on file");
      return { idx: i + 1, address, name, email, role, issues, valid: issues.length === 0 };
    });
  }, [csvText, state.properties]);

  const handleImportValidCsv = () => {
    const validRows = parsedCsv.filter((r) => r.valid);
    const added = importDemoContacts(validRows);
    setCsvOpen(false);
    showToast(`Simulated CSV import complete: added ${added} sample resident contact(s).`);
  };

  return (
    <AdminShell
      title="Resident Contact Management"
      subtitle="Property-based resident directory replacing manual master spreadsheets—automatically synced to neighborhood email groups."
      actions={
        <button
          type="button"
          onClick={() => setCsvOpen(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-pine-800 hover:bg-pine-900 text-white text-xs font-semibold cursor-pointer"
        >
          <Upload className="w-4 h-4" />
          CSV Import Preview
        </button>
      }
    >
      <div className="space-y-5">
        <div className="p-3.5 rounded-md bg-stone-200/70 border border-stone-300 text-xs text-stone-700">
          <strong>Fictional Demonstration Roster:</strong> All 132 property addresses, resident
          names, and <code>@example.com</code> emails below are entirely fictional and generated
          locally to demonstrate how TRACC could replace its master spreadsheet.
        </div>

        {toast && (
          <div className="p-3.5 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>{toast}</span>
          </div>
        )}

        {/* Health Summary Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div className="bg-white p-4 rounded-md border border-stone-200">
            <div className="text-xs text-stone-500">Total Properties / Contacts</div>
            <div className="mt-1 font-serif text-xl font-semibold text-stone-950">
              {state.properties.length} / {stats.totalContacts}
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setFilter("missing");
              setPage(1);
            }}
            className="text-left bg-white hover:bg-amber-50/50 p-4 rounded-md border border-stone-200 cursor-pointer"
          >
            <div className="text-xs text-amber-800 font-medium flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5" />
              Missing Contact Info
            </div>
            <div className="mt-1 font-serif text-xl font-semibold text-amber-900">
              {stats.missing} properties
            </div>
          </button>
          <button
            type="button"
            onClick={() => {
              setFilter("duplicates");
              setPage(1);
            }}
            className="text-left bg-white hover:bg-stone-50 p-4 rounded-md border border-stone-200 cursor-pointer"
          >
            <div className="text-xs text-stone-600 font-medium flex items-center gap-1">
              <Copy className="w-3.5 h-3.5" />
              Duplicate Emails Flagged
            </div>
            <div className="mt-1 font-serif text-xl font-semibold text-stone-950">
              {duplicateEmails.size} ({stats.duplicateProps} lots)
            </div>
          </button>
          <button
            type="button"
            onClick={() => {
              setFilter("bounced");
              setPage(1);
            }}
            className="text-left bg-white hover:bg-red-50/50 p-4 rounded-md border border-stone-200 cursor-pointer"
          >
            <div className="text-xs text-red-700 font-medium flex items-center gap-1">
              <MailWarning className="w-3.5 h-3.5" />
              Simulated Delivery Issues
            </div>
            <div className="mt-1 font-serif text-xl font-semibold text-red-800">
              {stats.bounced} bounced
            </div>
          </button>
        </div>

        {/* Search & Filter Bar */}
        <div className="bg-white rounded-md border border-stone-200 p-4 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: "all", label: "All Properties" },
                { id: "missing", label: "Missing Contact" },
                { id: "homeowners", label: "Homeowners" },
                { id: "tenants", label: "Tenants" },
                { id: "duplicates", label: "Duplicate Emails" },
                { id: "bounced", label: "Bounced" },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => {
                  setFilter(f.id);
                  setPage(1);
                }}
                className={`px-3 py-1.5 rounded text-xs font-semibold cursor-pointer ${
                  filter === f.id
                    ? "bg-pine-800 text-white"
                    : "bg-stone-100 text-stone-700 hover:bg-stone-200"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="relative md:w-72">
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search address, name, or email..."
              className="w-full pl-9 pr-3 py-1.5 text-sm border border-stone-300 rounded-md"
            />
          </div>
        </div>

        {/* Property Roster Table */}
        <div className="bg-white rounded-md border border-stone-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-stone-50 border-b border-stone-200 text-xs text-stone-600 uppercase">
                <tr>
                  <th className="px-4 py-3 font-semibold">Property</th>
                  <th className="px-4 py-3 font-semibold">Resident Contacts</th>
                  <th className="px-4 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200">
                {pagedProperties.map((prop) => (
                  <tr key={prop.id} className="hover:bg-stone-50/70 align-top">
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <div className="font-semibold text-stone-950">{prop.address}</div>
                      <div className="text-xs text-stone-500">{prop.lotNumber}</div>
                    </td>
                    <td className="px-4 py-3.5">
                      {prop.contacts.length === 0 ? (
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-amber-50 border border-amber-200 text-amber-900 text-xs font-medium">
                          <AlertCircle className="w-3.5 h-3.5" />
                          Missing resident email contact
                        </div>
                      ) : (
                        <div className="space-y-2">
                          {prop.contacts.map((c) => {
                            const isDup = duplicateEmails.has(c.email.trim().toLowerCase());
                            return (
                              <div
                                key={c.id}
                                className="flex flex-wrap items-center justify-between gap-2 p-2 rounded bg-stone-50 border border-stone-200/80"
                              >
                                <div className="min-w-0">
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <span className="font-semibold text-stone-900">{c.name}</span>
                                    <span className="px-1.5 py-0.5 rounded bg-white border border-stone-200 text-[10px] font-medium text-stone-700">
                                      {c.role}
                                    </span>
                                    {c.isPrimary && (
                                      <span className="px-1.5 py-0.5 rounded bg-pine-100 text-pine-900 text-[10px] font-semibold">
                                        Primary
                                      </span>
                                    )}
                                    {c.status === "bounced" && (
                                      <span className="px-1.5 py-0.5 rounded bg-red-100 text-red-800 text-[10px] font-semibold">
                                        Bounced
                                      </span>
                                    )}
                                    {c.status === "unsubscribed" && (
                                      <span className="px-1.5 py-0.5 rounded bg-stone-200 text-stone-700 text-[10px]">
                                        Unsubscribed
                                      </span>
                                    )}
                                    {isDup && (
                                      <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 text-[10px] font-semibold">
                                        Duplicate Email
                                      </span>
                                    )}
                                  </div>
                                  <div className="text-xs text-stone-600 mt-0.5">
                                    {c.email}
                                    {c.phone ? ` · ${c.phone}` : ""}
                                  </div>
                                  {c.deliveryIssueNote && (
                                    <div className="text-[11px] text-red-700 mt-0.5">
                                      {c.deliveryIssueNote}
                                    </div>
                                  )}
                                </div>
                                <div className="flex items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={() => openEditContact(prop, c)}
                                    className="p-1 text-stone-500 hover:text-stone-900 cursor-pointer"
                                    aria-label={`Edit ${c.name}`}
                                  >
                                    <Edit3 className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      deletePropertyContact(prop.id, c.id);
                                      showToast(`Removed ${c.name} from ${prop.address}.`);
                                    }}
                                    className="p-1 text-red-500 hover:text-red-700 cursor-pointer"
                                    aria-label={`Remove ${c.name}`}
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => openAddContact(prop)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-stone-300 bg-white hover:bg-stone-100 text-xs font-semibold text-stone-800 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Add Contact
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="px-4 py-3 bg-stone-50 border-t border-stone-200 flex items-center justify-between text-xs text-stone-600">
            <span>
              Showing {pagedProperties.length} of {filteredProperties.length} matching properties
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="px-2.5 py-1 rounded border border-stone-300 bg-white disabled:opacity-40 cursor-pointer"
              >
                Previous
              </button>
              <span>
                Page {page} of {totalPages}
              </span>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="px-2.5 py-1 rounded border border-stone-300 bg-white disabled:opacity-40 cursor-pointer"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Add / Edit Contact Modal */}
      {modalProperty && editingContact && (
        <div
          className="fixed inset-0 z-[60] bg-black/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSaveContact}
            className="bg-white rounded-lg border border-stone-200 max-w-md w-full p-6 shadow-xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-serif font-semibold text-stone-950">
                  Resident Contact
                </h2>
                <p className="text-xs text-stone-500">{modalProperty.address}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setModalProperty(null);
                  setEditingContact(null);
                }}
                className="p-1 text-stone-500 hover:text-stone-900 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={editingContact.name}
                  onChange={(e) => setEditingContact({ ...editingContact, name: e.target.value })}
                  placeholder="e.g., Morgan Ellis"
                  className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Email Address (use @example.com for demo) *
                </label>
                <input
                  type="email"
                  required
                  value={editingContact.email}
                  onChange={(e) => setEditingContact({ ...editingContact, email: e.target.value })}
                  placeholder="name@example.com"
                  className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">Role</label>
                  <select
                    value={editingContact.role}
                    onChange={(e) =>
                      setEditingContact({ ...editingContact, role: e.target.value as ResidentRole })
                    }
                    className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md bg-white"
                  >
                    <option value="Homeowner">Homeowner</option>
                    <option value="Tenant">Tenant</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Delivery Status
                  </label>
                  <select
                    value={editingContact.status}
                    onChange={(e) =>
                      setEditingContact({
                        ...editingContact,
                        status: e.target.value as ContactDeliveryStatus,
                        emailOptIn: e.target.value !== "unsubscribed",
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md bg-white"
                  >
                    <option value="active">Active</option>
                    <option value="bounced">Bounced</option>
                    <option value="unsubscribed">Unsubscribed</option>
                  </select>
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs text-stone-800 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={editingContact.isPrimary}
                  onChange={(e) =>
                    setEditingContact({ ...editingContact, isPrimary: e.target.checked })
                  }
                />
                Designate as Primary Property Contact
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setModalProperty(null);
                  setEditingContact(null);
                }}
                className="px-4 py-2 rounded-md bg-stone-100 text-xs font-semibold text-stone-800 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-md bg-pine-800 hover:bg-pine-900 text-white text-xs font-semibold cursor-pointer"
              >
                Save Contact
              </button>
            </div>
          </form>
        </div>
      )}

      {/* CSV Import Preview & Validation Modal */}
      {csvOpen && (
        <div
          className="fixed inset-0 z-[60] bg-black/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-lg border border-stone-200 max-w-2xl w-full max-h-[90vh] flex flex-col shadow-xl">
            <div className="px-6 py-4 border-b border-stone-200 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-serif font-semibold text-stone-950">
                  CSV Import Preview &amp; Validation (Sample Data)
                </h2>
                <p className="text-xs text-stone-500">
                  Validates addresses, email formats, and duplicates before adding contacts
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCsvOpen(false)}
                className="p-1 text-stone-500 hover:text-stone-900 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Sample CSV Input (Editable)
                </label>
                <textarea
                  rows={5}
                  value={csvText}
                  onChange={(e) => setCsvText(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-mono border border-stone-300 rounded-md"
                />
              </div>

              <div className="space-y-2">
                <div className="text-xs font-semibold text-stone-800">
                  Validation Preview ({parsedCsv.filter((r) => r.valid).length} valid /{" "}
                  {parsedCsv.length} rows)
                </div>
                <div className="border border-stone-200 rounded-md divide-y divide-stone-200 text-xs">
                  {parsedCsv.map((r) => (
                    <div
                      key={r.idx}
                      className={`p-3 flex flex-wrap items-center justify-between gap-2 ${
                        r.valid ? "bg-emerald-50/50" : "bg-amber-50/70"
                      }`}
                    >
                      <div>
                        <span className="font-semibold text-stone-900">{r.address}</span> — {r.name}{" "}
                        ({r.email}) · {r.role}
                      </div>
                      {r.valid ? (
                        <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-semibold">
                          Ready to Import
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded bg-amber-200 text-amber-950 font-semibold">
                          {r.issues.join(" · ")}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-stone-200 bg-stone-50 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setCsvOpen(false)}
                className="px-4 py-2 rounded-md bg-white border border-stone-300 text-xs font-semibold text-stone-800 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleImportValidCsv}
                disabled={parsedCsv.filter((r) => r.valid).length === 0}
                className="px-4 py-2 rounded-md bg-pine-800 hover:bg-pine-900 text-white text-xs font-semibold disabled:opacity-50 cursor-pointer"
              >
                Import {parsedCsv.filter((r) => r.valid).length} Valid Sample Row(s)
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
