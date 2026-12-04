"use client";

import React, { useState, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Send,
  Eye,
  Clock,
  Save,
  Paperclip,
  AlertTriangle,
  CheckCircle2,
  Mail,
  Users,
  FileText,
  X,
  Bold,
  Italic,
  List,
  Trash2,
} from "lucide-react";
import { AdminShell } from "@/components/AdminShell";
import { useDemo } from "@/lib/store";
import type { EmailCampaign, RecipientGroupType } from "@/lib/types";

const EMAIL_TEMPLATES = [
  {
    name: "Quarterly HOA Meeting Reminder",
    subject: "Reminder: Upcoming TRACC Quarterly HOA Board Meeting",
    body: "Hello Reserve at Cypress Creek Neighbors,\n\nPlease join the Board of Directors for our upcoming quarterly HOA meeting at the TRACC Pool House at 7:00 PM (please bring a folding chair).\n\nAgenda highlights:\n• Financial & reserve update\n• Common-area lake, gate & pool committee reports\n• Open homeowner comment period\n\nWe look forward to seeing you there.\n\nWarm regards,\nTRACC Board of Directors",
    classification: "formal_reminder" as const,
  },
  {
    name: "Gate Maintenance Alert",
    subject: "Scheduled Entrance Gate Maintenance Notice",
    body: "Neighbors,\n\nOur gate service technician will be on site performing preventative maintenance on our hydraulic entrance and exit gates.\n\n• Date & Time: [Insert Date & Window]\n• Impact: Brief intermittent delays while safety loops and hinges are tested.\n\nThank you for your patience and caution near the front entrance.\n\n— TRACC Gate & Security Committee",
    classification: "routine" as const,
  },
  {
    name: "Pool Season Update",
    subject: "TRACC Neighborhood Pool Update",
    body: "Hello Neighbors,\n\nHere is a quick update regarding our community pool:\n\n• Season: May through October (7 days a week for residents in good standing)\n• Maintenance Vacuuming: Mon / Wed / Fri (~12:00 PM – 2:00 PM)\n• Private Reservations: 2-hour ($100) or 3-hour ($150) blocks via the Pool Reservation Form.\n\nPlease enjoy the pool safely—remember there are no lifeguards on duty.\n\n— TRACC Pool Committee",
    classification: "routine" as const,
  },
  {
    name: "Social Event Invitation",
    subject: "You're Invited: Reserve at Cypress Creek Neighborhood Gathering",
    body: "Hi Neighbors,\n\nThe Social & Welcome Committee invites your household to join us for our upcoming neighborhood gathering!\n\n• Event: [Event Name]\n• Date & Time: [Date & Time]\n• Location: TRACC Pool House\n\nWe hope to see familiar faces and welcome new neighbors!\n\n— TRACC Social Committee",
    classification: "routine" as const,
  },
];

const RECIPIENT_GROUPS: { id: RecipientGroupType; label: string; description: string }[] = [
  { id: "all_subscribed", label: "All Subscribed Residents", description: "All opted-in homeowners & tenants" },
  { id: "homeowners", label: "Homeowners Only", description: "Opted-in property owners" },
  { id: "tenants", label: "Tenants Only", description: "Opted-in residential tenants" },
  { id: "board_members", label: "Board Members", description: "Current 5-member HOA Board" },
  { id: "custom_group", label: "Custom Street / Segment Group", description: "Predefined neighborhood segment" },
  { id: "selected_properties", label: "Selected Properties", description: "Hand-pick specific addresses" },
];

const CUSTOM_GROUPS = [
  "Lakefront & Egret Pond Ct",
  "Cypress Reserve Dr Residents",
  "Primary Contacts Only",
];

const SAMPLE_ATTACHMENTS = [
  "Q1-2027-Meeting-Agenda-Sample.pdf",
  "Pool-Reservation-Guidelines-2026.pdf",
  "Gate-Maintenance-Schedule-Sample.pdf",
];

export default function AdminCommunicationsPage() {
  const { state, saveCampaign, deleteCampaign, getRecipientsForGroup } = useDemo();
  const [tab, setTab] = useState<"compose" | "drafts" | "history">("compose");

  // Composer State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [recipientGroup, setRecipientGroup] = useState<RecipientGroupType>("all_subscribed");
  const [customGroupName, setCustomGroupName] = useState(CUSTOM_GROUPS[0]);
  const [selectedPropertyIds, setSelectedPropertyIds] = useState<string[]>([]);
  const [attachments, setAttachments] = useState<string[]>([]);
  const [noticeClassification, setNoticeClassification] = useState<"routine" | "formal_reminder">("routine");
  const [alsoPublishAnnouncement, setAlsoPublishAnnouncement] = useState(true);
  const [scheduleDate, setScheduleDate] = useState("");

  // Modals & feedback
  const [previewOpen, setPreviewOpen] = useState(false);
  const [confirmSendOpen, setConfirmSendOpen] = useState(false);
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [testEmailAddress, setTestEmailAddress] = useState("board.reviewer@example.com");
  const [testSentBanner, setTestSentBanner] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [expandedHistoryId, setExpandedHistoryId] = useState<string | null>(null);

  const recipients = useMemo(
    () => getRecipientsForGroup(recipientGroup, selectedPropertyIds, customGroupName),
    [getRecipientsForGroup, recipientGroup, selectedPropertyIds, customGroupName]
  );

  const bouncedInSelection = recipients.filter((r) => r.status === "bounced");

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 5000);
  };

  const getGroupLabel = () => {
    if (recipientGroup === "custom_group") return `Custom: ${customGroupName}`;
    if (recipientGroup === "selected_properties")
      return `Selected Properties (${selectedPropertyIds.length})`;
    return RECIPIENT_GROUPS.find((g) => g.id === recipientGroup)?.label || "Residents";
  };

  const applyTemplate = (tpl: (typeof EMAIL_TEMPLATES)[number]) => {
    setSubject(tpl.subject);
    setBody(tpl.body);
    setNoticeClassification(tpl.classification);
  };

  const insertFormatting = (snippet: string) => {
    setBody((prev) => (prev ? `${prev}\n${snippet}` : snippet));
  };

  const toggleAttachment = (name: string) => {
    setAttachments((prev) =>
      prev.includes(name) ? prev.filter((a) => a !== name) : [...prev, name]
    );
  };

  const resetComposer = () => {
    setEditingId(null);
    setSubject("");
    setBody("");
    setAttachments([]);
    setScheduleDate("");
  };

  const handleSaveDraft = () => {
    if (!subject.trim()) return;
    const cmp: EmailCampaign = {
      id: editingId || `cmp-${Date.now()}`,
      subject: subject.trim(),
      body,
      recipientGroup,
      recipientGroupLabel: getGroupLabel(),
      selectedPropertyIds: recipientGroup === "selected_properties" ? selectedPropertyIds : undefined,
      customGroupName: recipientGroup === "custom_group" ? customGroupName : undefined,
      recipientCount: recipients.length,
      attachments,
      status: "draft",
      noticeClassification,
      createdAt: new Date().toISOString(),
    };
    saveCampaign(cmp, false);
    showToast(`Saved draft "${cmp.subject}".`);
    resetComposer();
    setTab("drafts");
  };

  const handleConfirmSchedule = () => {
    if (!subject.trim() || !scheduleDate) return;
    const cmp: EmailCampaign = {
      id: editingId || `cmp-${Date.now()}`,
      subject: subject.trim(),
      body,
      recipientGroup,
      recipientGroupLabel: getGroupLabel(),
      selectedPropertyIds: recipientGroup === "selected_properties" ? selectedPropertyIds : undefined,
      customGroupName: recipientGroup === "custom_group" ? customGroupName : undefined,
      recipientCount: recipients.length,
      attachments,
      status: "scheduled",
      noticeClassification,
      createdAt: new Date().toISOString(),
      scheduledFor: scheduleDate,
    };
    saveCampaign(cmp, false);
    setScheduleOpen(false);
    showToast(`Simulated schedule set for "${cmp.subject}" on ${scheduleDate}.`);
    resetComposer();
    setTab("drafts");
  };

  const handleConfirmSend = () => {
    const failedEmails = bouncedInSelection.map((b) => ({
      email: b.email,
      property: b.property,
      reason: "550 Mailbox unavailable (simulated bounce)",
    }));
    const delivered = Math.max(0, recipients.length - failedEmails.length);
    const opened = Math.round(delivered * 0.78);

    const cmp: EmailCampaign = {
      id: editingId || `cmp-${Date.now()}`,
      subject: subject.trim(),
      body,
      recipientGroup,
      recipientGroupLabel: getGroupLabel(),
      selectedPropertyIds: recipientGroup === "selected_properties" ? selectedPropertyIds : undefined,
      customGroupName: recipientGroup === "custom_group" ? customGroupName : undefined,
      recipientCount: recipients.length,
      attachments,
      status: "sent",
      noticeClassification,
      createdAt: new Date().toISOString(),
      sentAt: new Date().toISOString(),
      stats: {
        delivered,
        opened,
        bounced: failedEmails.length,
        failedEmails,
      },
    };

    saveCampaign(cmp, alsoPublishAnnouncement);
    setConfirmSendOpen(false);
    showToast(
      `Simulated email sent to ${recipients.length} recipient(s) (${delivered} delivered, ${failedEmails.length} bounced)${
        alsoPublishAnnouncement ? " and published to the website announcements!" : "."
      }`
    );
    resetComposer();
    setTab("history");
  };

  const loadDraftIntoComposer = (cmp: EmailCampaign) => {
    setEditingId(cmp.id);
    setSubject(cmp.subject);
    setBody(cmp.body);
    setRecipientGroup(cmp.recipientGroup);
    if (cmp.customGroupName) setCustomGroupName(cmp.customGroupName);
    if (cmp.selectedPropertyIds) setSelectedPropertyIds(cmp.selectedPropertyIds);
    setAttachments(cmp.attachments);
    setNoticeClassification(cmp.noticeClassification);
    setTab("compose");
  };

  const draftsAndScheduled = state.campaigns.filter(
    (c) => c.status === "draft" || c.status === "scheduled"
  );
  const sentHistory = state.campaigns.filter((c) => c.status === "sent");

  return (
    <AdminShell
      title="Neighborhood-Wide Communications"
      subtitle="Replace manual resident spreadsheets and Yahoo Mail BCC lists with one integrated, auditable email composer."
    >
      <div className="space-y-6">
        {/* Strict Simulation + Statutory Notice Disclaimer */}
        <div className="p-4 rounded-md bg-amber-50 border border-amber-200 flex items-start gap-3 text-xs text-amber-950">
          <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p>
              <strong>100% Simulated Communications &amp; Provider Capabilities Note:</strong> No real
              emails are ever sent and no external email provider is connected. If TRACC uses its
              existing Yahoo Mail account via server-side SMTP in production, basic sending works
              cleanly, while advanced open-rate and automated bounce-webhook tracking shown in this
              demo would require a dedicated transactional email service (e.g., Resend or Postmark).
            </p>
            <p className="text-amber-900">
              <strong>Routine vs. Legally Required Notices:</strong> Bulk email is ideal for routine
              community updates, maintenance alerts, and meeting reminders, but does{" "}
              <strong>not</strong> automatically satisfy statutory notice requirements under Texas
              Property Code or TRACC governing documents (which may require mailed or formally
              opted-in delivery).
            </p>
          </div>
        </div>

        {toast && (
          <div className="p-3.5 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
              <span>{toast}</span>
            </div>
            <Link href="/announcements" className="text-xs font-semibold underline shrink-0">
              Check Public Announcements →
            </Link>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="inline-flex rounded-md bg-white p-1 border border-stone-200">
          <button
            type="button"
            onClick={() => setTab("compose")}
            className={`px-4 py-2 rounded text-xs font-semibold cursor-pointer ${
              tab === "compose" ? "bg-pine-800 text-white" : "text-stone-600 hover:text-stone-900"
            }`}
          >
            Compose Email
          </button>
          <button
            type="button"
            onClick={() => setTab("drafts")}
            className={`px-4 py-2 rounded text-xs font-semibold cursor-pointer ${
              tab === "drafts" ? "bg-pine-800 text-white" : "text-stone-600 hover:text-stone-900"
            }`}
          >
            Drafts &amp; Scheduled ({draftsAndScheduled.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("history")}
            className={`px-4 py-2 rounded text-xs font-semibold cursor-pointer ${
              tab === "history" ? "bg-pine-800 text-white" : "text-stone-600 hover:text-stone-900"
            }`}
          >
            Communication History ({sentHistory.length})
          </button>
        </div>

        {/* COMPOSE TAB */}
        {tab === "compose" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-8 bg-white rounded-md border border-stone-200 p-6 space-y-5">
              {/* Templates Bar */}
              <div>
                <div className="text-xs font-semibold text-stone-700 mb-2">
                  Start from a Board Template (Optional)
                </div>
                <div className="flex flex-wrap gap-2">
                  {EMAIL_TEMPLATES.map((tpl) => (
                    <button
                      key={tpl.name}
                      type="button"
                      onClick={() => applyTemplate(tpl)}
                      className="px-2.5 py-1.5 rounded bg-stone-50 hover:bg-pine-50 border border-stone-200 hover:border-pine-300 text-xs font-medium text-stone-800 cursor-pointer"
                    >
                      <FileText className="w-3 h-3 inline mr-1 text-pine-700" />
                      {tpl.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Notice Classification */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label
                  className={`p-3 rounded-md border cursor-pointer text-xs ${
                    noticeClassification === "routine"
                      ? "bg-pine-50 border-pine-700 text-pine-950"
                      : "bg-white border-stone-200 text-stone-700"
                  }`}
                >
                  <input
                    type="radio"
                    name="noticeType"
                    checked={noticeClassification === "routine"}
                    onChange={() => setNoticeClassification("routine")}
                    className="mr-2"
                  />
                  <strong>Routine Community Communication</strong>
                  <p className="mt-1 text-[11px] text-stone-600 pl-5">
                    General updates, maintenance alerts, pool &amp; social news.
                  </p>
                </label>
                <label
                  className={`p-3 rounded-md border cursor-pointer text-xs ${
                    noticeClassification === "formal_reminder"
                      ? "bg-amber-50 border-amber-500 text-amber-950"
                      : "bg-white border-stone-200 text-stone-700"
                  }`}
                >
                  <input
                    type="radio"
                    name="noticeType"
                    checked={noticeClassification === "formal_reminder"}
                    onChange={() => setNoticeClassification("formal_reminder")}
                    className="mr-2"
                  />
                  <strong>Courtesy Reminder (Formal Notice Separate)</strong>
                  <p className="mt-1 text-[11px] text-stone-600 pl-5">
                    Adds statutory disclaimer that official mailed notice still applies where
                    required.
                  </p>
                </label>
              </div>

              {/* Subject */}
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Email Subject *
                </label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="e.g., Spring Lake Shoreline Clean-Up — Saturday at 8:00 AM"
                  className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md"
                />
              </div>

              {/* Rich-Text Helper Toolbar + Message Body */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-semibold text-stone-700">Message Body *</label>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => insertFormatting("**Important:** ")}
                      className="p-1 rounded border border-stone-200 hover:bg-stone-100 text-stone-600 cursor-pointer"
                      title="Insert bold callout"
                    >
                      <Bold className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => insertFormatting("_Note: _")}
                      className="p-1 rounded border border-stone-200 hover:bg-stone-100 text-stone-600 cursor-pointer"
                      title="Insert italic note"
                    >
                      <Italic className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => insertFormatting("• Bullet item\n• Bullet item")}
                      className="p-1 rounded border border-stone-200 hover:bg-stone-100 text-stone-600 cursor-pointer"
                      title="Insert bullet list"
                    >
                      <List className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <textarea
                  rows={9}
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder="Write your neighborhood email message..."
                  className="w-full px-3 py-2.5 text-sm border border-stone-300 rounded-md leading-relaxed"
                />
              </div>

              {/* Attachment Simulation */}
              <div className="space-y-2">
                <div className="text-xs font-semibold text-stone-700 flex items-center gap-1.5">
                  <Paperclip className="w-3.5 h-3.5" />
                  Simulated PDF Attachments
                </div>
                <div className="flex flex-wrap gap-2">
                  {SAMPLE_ATTACHMENTS.map((file) => {
                    const active = attachments.includes(file);
                    return (
                      <button
                        key={file}
                        type="button"
                        onClick={() => toggleAttachment(file)}
                        className={`px-2.5 py-1 rounded text-xs border cursor-pointer ${
                          active
                            ? "bg-pine-800 text-white border-pine-800"
                            : "bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100"
                        }`}
                      >
                        {active ? "✓ " : "+ "}
                        {file}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Simultaneously publish to website */}
              <label className="flex items-start gap-2.5 p-3.5 rounded-md bg-pine-50 border border-pine-100 cursor-pointer">
                <input
                  type="checkbox"
                  checked={alsoPublishAnnouncement}
                  onChange={(e) => setAlsoPublishAnnouncement(e.target.checked)}
                  className="mt-0.5"
                />
                <span className="text-xs text-pine-950">
                  <strong>Simultaneously publish as a website announcement</strong> — automatically
                  posts this message to the public homepage and Announcements page when sent.
                </span>
              </label>

              {/* Action Buttons */}
              <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-stone-200">
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setPreviewOpen(true)}
                    disabled={!subject.trim() && !body.trim()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-stone-300 bg-white hover:bg-stone-100 text-xs font-semibold text-stone-800 disabled:opacity-50 cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    Preview Email
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveDraft}
                    disabled={!subject.trim()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-stone-300 bg-white hover:bg-stone-100 text-xs font-semibold text-stone-800 disabled:opacity-50 cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    Save Draft
                  </button>
                  <button
                    type="button"
                    onClick={() => setScheduleOpen(true)}
                    disabled={!subject.trim() || !body.trim() || recipients.length === 0}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-stone-300 bg-white hover:bg-stone-100 text-xs font-semibold text-stone-800 disabled:opacity-50 cursor-pointer"
                  >
                    <Clock className="w-3.5 h-3.5" />
                    Schedule
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setConfirmSendOpen(true)}
                  disabled={!subject.trim() || !body.trim() || recipients.length === 0}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-md bg-pine-800 hover:bg-pine-900 text-white text-xs font-semibold disabled:opacity-50 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  Review &amp; Simulate Send ({recipients.length})
                </button>
              </div>
            </div>

            {/* Right Column: Recipient Selector + Test Email */}
            <div className="lg:col-span-4 space-y-5">
              <div className="bg-white rounded-md border border-stone-200 p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-serif font-semibold text-stone-950 flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-pine-800" />
                    Recipient Audience
                  </h2>
                  <span className="px-2.5 py-0.5 rounded-full bg-pine-100 text-pine-900 text-xs font-bold">
                    {recipients.length} recipients
                  </span>
                </div>

                <div className="space-y-2">
                  {RECIPIENT_GROUPS.map((g) => (
                    <label
                      key={g.id}
                      className={`block p-2.5 rounded border cursor-pointer text-xs transition-colors ${
                        recipientGroup === g.id
                          ? "bg-pine-50 border-pine-700"
                          : "bg-white border-stone-200 hover:bg-stone-50"
                      }`}
                    >
                      <div className="flex items-center gap-2 font-semibold text-stone-900">
                        <input
                          type="radio"
                          name="recipientGroup"
                          checked={recipientGroup === g.id}
                          onChange={() => setRecipientGroup(g.id)}
                        />
                        {g.label}
                      </div>
                      <div className="text-[11px] text-stone-500 pl-5 mt-0.5">{g.description}</div>
                    </label>
                  ))}
                </div>

                {recipientGroup === "custom_group" && (
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1">
                      Select Custom Group
                    </label>
                    <select
                      value={customGroupName}
                      onChange={(e) => setCustomGroupName(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-stone-300 rounded-md bg-white"
                    >
                      {CUSTOM_GROUPS.map((cg) => (
                        <option key={cg} value={cg}>
                          {cg}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {recipientGroup === "selected_properties" && (
                  <div className="space-y-1.5">
                    <div className="text-xs font-semibold text-stone-700">
                      Pick Properties (showing first 15 with email)
                    </div>
                    <div className="max-h-44 overflow-y-auto border border-stone-200 rounded p-2 space-y-1">
                      {state.properties
                        .filter((p) => p.contacts.length > 0)
                        .slice(0, 15)
                        .map((p) => (
                          <label key={p.id} className="flex items-center gap-2 text-xs cursor-pointer">
                            <input
                              type="checkbox"
                              checked={selectedPropertyIds.includes(p.id)}
                              onChange={(e) =>
                                setSelectedPropertyIds((prev) =>
                                  e.target.checked
                                    ? [...prev, p.id]
                                    : prev.filter((id) => id !== p.id)
                                )
                              }
                            />
                            <span className="truncate">{p.address}</span>
                          </label>
                        ))}
                    </div>
                  </div>
                )}

                {bouncedInSelection.length > 0 && (
                  <div className="p-2.5 rounded bg-amber-50 border border-amber-200 text-[11px] text-amber-900">
                    <strong>Delivery Health Note:</strong> {bouncedInSelection.length} contact(s) in
                    this group have prior simulated bounce flags and will be tracked in delivery
                    results.
                  </div>
                )}
              </div>

              {/* Send Test Email Simulation */}
              <div className="bg-white rounded-md border border-stone-200 p-5 space-y-3">
                <h2 className="text-sm font-serif font-semibold text-stone-950 flex items-center gap-1.5">
                  <Mail className="w-4 h-4 text-pine-800" />
                  Test Email Simulation
                </h2>
                <input
                  type="email"
                  value={testEmailAddress}
                  onChange={(e) => setTestEmailAddress(e.target.value)}
                  placeholder="board.member@example.com"
                  className="w-full px-3 py-1.5 text-xs border border-stone-300 rounded-md"
                />
                <button
                  type="button"
                  onClick={() => {
                    setTestSentBanner(
                      `Simulated test email queued for ${testEmailAddress} (no real email sent).`
                    );
                    setTimeout(() => setTestSentBanner(null), 4000);
                  }}
                  className="w-full py-2 rounded-md bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-semibold cursor-pointer"
                >
                  Simulate Test Email
                </button>
                {testSentBanner && (
                  <p className="text-[11px] text-emerald-800 bg-emerald-50 border border-emerald-200 rounded p-2">
                    {testSentBanner}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* DRAFTS & SCHEDULED TAB */}
        {tab === "drafts" && (
          <div className="bg-white rounded-md border border-stone-200 divide-y divide-stone-200">
            {draftsAndScheduled.length === 0 ? (
              <div className="p-10 text-center text-sm text-stone-500">
                No drafts or scheduled emails. Compose a message to save one here.
              </div>
            ) : (
              draftsAndScheduled.map((cmp) => (
                <div
                  key={cmp.id}
                  className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center gap-2 text-xs mb-1">
                      <span
                        className={`px-2 py-0.5 rounded font-semibold uppercase text-[10px] ${
                          cmp.status === "scheduled"
                            ? "bg-sky-50 text-sky-800 border border-sky-200"
                            : "bg-stone-100 text-stone-700"
                        }`}
                      >
                        {cmp.status}
                      </span>
                      <span className="text-stone-500">{cmp.recipientGroupLabel}</span>
                      {cmp.scheduledFor && (
                        <span className="text-sky-800 font-medium">
                          Scheduled: {cmp.scheduledFor}
                        </span>
                      )}
                    </div>
                    <h3 className="text-base font-serif font-semibold text-stone-950">
                      {cmp.subject}
                    </h3>
                    <p className="text-xs text-stone-600 line-clamp-1 mt-0.5">{cmp.body}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => loadDraftIntoComposer(cmp)}
                      className="px-3 py-1.5 rounded bg-pine-800 hover:bg-pine-900 text-white text-xs font-semibold cursor-pointer"
                    >
                      Open in Composer
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteCampaign(cmp.id)}
                      className="p-1.5 rounded border border-stone-300 text-red-600 hover:bg-red-50 cursor-pointer"
                      aria-label="Delete draft"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* HISTORY TAB */}
        {tab === "history" && (
          <div className="space-y-4">
            {sentHistory.map((cmp) => {
              const expanded = expandedHistoryId === cmp.id;
              return (
                <div key={cmp.id} className="bg-white rounded-md border border-stone-200 p-5">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs mb-1">
                        <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 font-semibold">
                          Simulated Sent
                        </span>
                        <span className="text-stone-500">{cmp.recipientGroupLabel}</span>
                        {cmp.publishedAsAnnouncementId && (
                          <span className="px-2 py-0.5 rounded bg-pine-50 text-pine-900 font-medium">
                            Cross-Posted to Website
                          </span>
                        )}
                      </div>
                      <h3 className="text-base font-serif font-semibold text-stone-950">
                        {cmp.subject}
                      </h3>
                      <p className="text-xs text-stone-500 mt-0.5">
                        Sent {cmp.sentAt ? new Date(cmp.sentAt).toLocaleString() : cmp.createdAt}
                      </p>
                    </div>

                    {cmp.stats && (
                      <div className="flex flex-wrap items-center gap-4 text-xs">
                        <div className="text-center px-3 py-1.5 rounded bg-stone-50 border border-stone-200">
                          <div className="font-bold text-stone-950">{cmp.stats.delivered}</div>
                          <div className="text-stone-500">Sim. Delivered</div>
                        </div>
                        <div className="text-center px-3 py-1.5 rounded bg-stone-50 border border-stone-200">
                          <div className="font-bold text-pine-800">
                            {cmp.stats.delivered > 0
                              ? `${Math.round((cmp.stats.opened / cmp.stats.delivered) * 100)}%`
                              : "0%"}
                          </div>
                          <div className="text-stone-500">Sim. Opened</div>
                        </div>
                        <div className="text-center px-3 py-1.5 rounded bg-amber-50 border border-amber-200">
                          <div className="font-bold text-amber-900">{cmp.stats.bounced}</div>
                          <div className="text-amber-800">Sim. Bounced</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setExpandedHistoryId(expanded ? null : cmp.id)}
                          className="text-xs font-semibold text-pine-800 hover:underline cursor-pointer"
                        >
                          {expanded ? "Hide details" : "View details"}
                        </button>
                      </div>
                    )}
                  </div>

                  {expanded && (
                    <div className="mt-4 pt-4 border-t border-stone-200 grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
                      <div>
                        <div className="font-semibold text-stone-800 mb-1.5">Message Content</div>
                        <div className="p-3 rounded bg-stone-50 border border-stone-200 whitespace-pre-line text-stone-700 leading-relaxed">
                          {cmp.body}
                        </div>
                      </div>
                      <div>
                        <div className="font-semibold text-stone-800 mb-1.5">
                          Simulated Bounced / Failed Deliveries ({cmp.stats?.failedEmails.length || 0})
                        </div>
                        {cmp.stats?.failedEmails.length ? (
                          <ul className="space-y-2">
                            {cmp.stats.failedEmails.map((f) => (
                              <li
                                key={f.email}
                                className="p-2.5 rounded bg-amber-50 border border-amber-200 text-amber-950"
                              >
                                <div className="font-semibold">{f.email}</div>
                                <div className="text-amber-800">
                                  {f.property} — {f.reason}
                                </div>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className="text-stone-500">No delivery issues recorded.</p>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Email Preview Modal */}
      {previewOpen && (
        <div
          className="fixed inset-0 z-[60] bg-black/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setPreviewOpen(false)}
        >
          <div
            className="bg-white rounded-lg border border-stone-200 max-w-xl w-full overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 bg-pine-950 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="relative w-8 h-8 rounded-full overflow-hidden bg-white">
                  <Image src="/images/logo.webp" alt="TRACC seal" fill sizes="32px" className="object-contain" />
                </div>
                <span className="font-serif text-sm font-semibold">
                  The Reserve at Cypress Creek
                </span>
              </div>
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                className="text-stone-300 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="text-xs text-stone-500 space-y-1 border-b border-stone-200 pb-3">
                <div>
                  <strong>To:</strong> {getGroupLabel()} ({recipients.length} recipients — private
                  individual delivery)
                </div>
                <div>
                  <strong>Subject:</strong> {subject || "(No subject)"}
                </div>
                {attachments.length > 0 && (
                  <div>
                    <strong>Attachments:</strong> {attachments.join(", ")}
                  </div>
                )}
              </div>
              <div className="text-sm text-stone-800 whitespace-pre-line leading-relaxed max-h-72 overflow-y-auto">
                {body || "(No message body)"}
              </div>
              {noticeClassification === "formal_reminder" && (
                <div className="p-3 rounded bg-stone-100 text-[11px] text-stone-600">
                  Note: This email is a routine courtesy reminder and does not replace formal
                  statutory notice where required by Texas law or TRACC governing documents.
                </div>
              )}
              <div className="pt-3 border-t border-stone-200 text-[11px] text-stone-400">
                Sent via The Reserve at Cypress Creek Community Portal (Demo Preview) · Manage
                communication preferences
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Send Confirmation Modal */}
      {confirmSendOpen && (
        <div
          className="fixed inset-0 z-[60] bg-black/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-lg border border-stone-200 max-w-md w-full p-6 shadow-xl space-y-4">
            <h2 className="text-lg font-serif font-semibold text-stone-950">
              Confirm Simulated Email Send
            </h2>
            <div className="p-3.5 rounded bg-stone-50 border border-stone-200 text-xs space-y-1.5 text-stone-700">
              <div>
                <strong>Subject:</strong> {subject}
              </div>
              <div>
                <strong>Audience:</strong> {getGroupLabel()}
              </div>
              <div>
                <strong>Recipient Count:</strong> {recipients.length} subscribed contact(s)
              </div>
              <div>
                <strong>Also publish to website:</strong> {alsoPublishAnnouncement ? "Yes" : "No"}
              </div>
            </div>
            <p className="text-xs text-stone-600 leading-relaxed">
              This is a <strong>safe demonstration</strong>. No actual email will be transmitted;
              simulated delivery results will be recorded immediately in Communication History.
            </p>
            <div className="flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmSendOpen(false)}
                className="px-4 py-2 rounded-md bg-stone-100 hover:bg-stone-200 text-xs font-semibold text-stone-800 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmSend}
                className="px-4 py-2 rounded-md bg-pine-800 hover:bg-pine-900 text-white text-xs font-semibold cursor-pointer"
              >
                Confirm Simulated Send
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Schedule Modal */}
      {scheduleOpen && (
        <div
          className="fixed inset-0 z-[60] bg-black/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-lg border border-stone-200 max-w-sm w-full p-6 shadow-xl space-y-4">
            <h2 className="text-lg font-serif font-semibold text-stone-950">
              Simulate Scheduled Send
            </h2>
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Scheduled Date &amp; Time
              </label>
              <input
                type="datetime-local"
                value={scheduleDate}
                onChange={(e) => setScheduleDate(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setScheduleOpen(false)}
                className="px-4 py-2 rounded-md bg-stone-100 text-xs font-semibold text-stone-800 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmSchedule}
                disabled={!scheduleDate}
                className="px-4 py-2 rounded-md bg-pine-800 text-white text-xs font-semibold disabled:opacity-50 cursor-pointer"
              >
                Save Schedule
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
