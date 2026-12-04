"use client";

import React, { useState } from "react";
import { Plus, Trash2, ChevronDown, ChevronUp, ShieldAlert, Mail } from "lucide-react";
import { RequestShell, generateReferenceNumber, makeDemoId } from "./RequestShell";
import { useDemo } from "@/lib/store";
import { emailService, getDestinationEmail } from "@/lib/email-service";
import {
  POOL_STANDARD_RULES,
  POOL_WAIVER_INDEMNIFICATION,
  POOL_WAIVER_MULTI_OWNER_NOTE,
} from "@/lib/form-source-content";
import type { ResidentRequest } from "@/lib/types";

interface CoOwnerEntry {
  id: string;
  name: string;
  email: string;
}

export function PoolCardForm() {
  const { state, addResidentRequest } = useDemo();
  const [primaryOwnerName, setPrimaryOwnerName] = useState("");
  const [propertyAddress, setPropertyAddress] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [requestKind, setRequestKind] = useState<"New Pool Access Card" | "Replacement Pool Access Card">(
    "New Pool Access Card"
  );
  const [childrenCount, setChildrenCount] = useState("0");
  const [childrenAges, setChildrenAges] = useState("");
  const [coOwners, setCoOwners] = useState<CoOwnerEntry[]>([
    { id: "co-1", name: "", email: "" },
  ]);

  const [rulesExpanded, setRulesExpanded] = useState(true);
  const [acknowledgedRules, setAcknowledgedRules] = useState(false);
  const [acknowledgedWaiver, setAcknowledgedWaiver] = useState(false);
  const [primarySignature, setPrimarySignature] = useState("");
  const [signatureDate, setSignatureDate] = useState(() => new Date().toISOString().slice(0, 10));

  const [step, setStep] = useState<"edit" | "review" | "submitted">("edit");
  const [errors, setErrors] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedRequest, setSubmittedRequest] = useState<ResidentRequest | null>(null);

  const destinationEmail = getDestinationEmail("pool_card", state.emailRouting);

  const handleFillSample = () => {
    setPrimaryOwnerName("Hannah Mitchell (Demo)");
    setPropertyAddress("14418 Egret Pond Ct");
    setEmail("hannah.mitchell.demo@example.com");
    setPhone("(281) 555-6302");
    setRequestKind("New Pool Access Card");
    setChildrenCount("2");
    setChildrenAges("7, 11");
    setCoOwners([
      { id: "co-1", name: "Benjamin Mitchell (Demo)", email: "benjamin.mitchell.demo@example.com" },
    ]);
    setAcknowledgedRules(true);
    setAcknowledgedWaiver(true);
    setPrimarySignature("Hannah Mitchell (Demo)");
    setSignatureDate(new Date().toISOString().slice(0, 10));
    setErrors([]);
  };

  const addCoOwner = () => {
    setCoOwners((prev) => [
      ...prev,
      { id: `co-${prev.length + 1}-${Math.random().toString(36).slice(2, 5)}`, name: "", email: "" },
    ]);
  };

  const removeCoOwner = (id: string) => {
    setCoOwners((prev) => prev.filter((c) => c.id !== id));
  };

  const updateCoOwner = (id: string, field: "name" | "email", value: string) => {
    setCoOwners((prev) => prev.map((c) => (c.id === id ? { ...c, [field]: value } : c)));
  };

  const namedCoOwners = coOwners.filter((c) => c.name.trim().length > 0);

  const validate = () => {
    const errs: string[] = [];
    if (!primaryOwnerName.trim()) errs.push("Primary homeowner name is required.");
    if (!propertyAddress.trim()) errs.push("Property address is required.");
    if (!email.trim() || !email.includes("@")) errs.push("A valid email address is required.");
    if (!phone.trim()) errs.push("Contact telephone number is required.");
    for (const co of namedCoOwners) {
      if (!co.email.trim() || !co.email.includes("@")) {
        errs.push(
          `Please provide an independent email address for co-owner "${co.name}" so they can sign separately (one owner cannot sign on behalf of another).`
        );
      }
    }
    if (!acknowledgedRules) errs.push("You must acknowledge all 27 TRACC Standard Pool Rules.");
    if (!acknowledgedWaiver)
      errs.push("You must acknowledge the Liability Waiver & Indemnification provision.");
    if (!primarySignature.trim())
      errs.push("Please type your full name in the Primary Homeowner Electronic Signature field.");
    if (!signatureDate) errs.push("Signature date is required.");
    setErrors(errs);
    return errs.length === 0;
  };

  const handleContinueReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) setStep("review");
  };

  const handleConfirmSubmit = () => {
    if (isSubmitting || submittedRequest) return;
    setIsSubmitting(true);
    const ref = generateReferenceNumber();
    const now = new Date().toISOString();

    const coOwnerSummary =
      namedCoOwners.length > 0
        ? namedCoOwners
            .map((c) => `${c.name} (${c.email}) — Independent Signature Invite Pending (Demo)`)
            .join("; ")
        : "Single homeowner on deed";

    const details: Record<string, string> = {
      "Card Request Type": requestKind,
      "Primary Homeowner": primaryOwnerName.trim(),
      "Additional Homeowners on Deed": coOwnerSummary,
      "Number of Children in Household": childrenCount,
      "Ages of Children": childrenAges.trim() || "None listed",
      "Standard Pool Rules (27 Rules)": "Acknowledged by Primary Homeowner",
      "Liability Waiver & Indemnification": "Acknowledged by Primary Homeowner",
      "Primary Electronic Signature (Demo)": `${primarySignature.trim()} (Signed ${signatureDate} — simulated, not legally verified)`,
      "Multi-Owner Requirement":
        namedCoOwners.length > 0
          ? "All listed homeowners must complete independent signatures before key card issuance."
          : "Primary owner signed; HOA to verify deed & assessment good standing.",
    };

    const emails = emailService.buildRequestEmails({
      referenceNumber: ref,
      type: "pool_card",
      typeLabel: "Pool Access Card & Waiver",
      homeownerName: primaryOwnerName.trim(),
      propertyAddress: propertyAddress.trim(),
      email: email.trim(),
      phone: phone.trim(),
      submittedAt: now,
      details,
      attachments: [],
      routing: state.emailRouting,
    });

    const record: ResidentRequest = {
      id: makeDemoId("req"),
      referenceNumber: ref,
      type: "pool_card",
      typeLabel: "Pool Access Card & Waiver",
      homeownerName: primaryOwnerName.trim(),
      propertyAddress: propertyAddress.trim(),
      email: email.trim(),
      phone: phone.trim(),
      submittedAt: now,
      status: "New",
      assignedTo: "Steven Schaefer (Pool Committee)",
      summary: `${requestKind} — ${1 + namedCoOwners.length} homeowner(s) listed`,
      details,
      hoaOfficeFields: {
        "Last Name (HOA Use)": primaryOwnerName.trim().split(" ").slice(-1)[0] || "",
        "Tag ID (HOA Use)": "Unassigned",
        "Add'l Tag ID (HOA Use)": "Unassigned",
      },
      attachments: [],
      boardEmailPreview: emails.boardEmail,
      homeownerEmailPreview: emails.homeownerEmail,
      internalNotes: [],
      activityHistory: [
        {
          id: makeDemoId("hist"),
          timestamp: now,
          actor: primaryOwnerName.trim(),
          summary: `Submitted Pool Access Card & Waiver (${ref})`,
        },
      ],
      sourceFormPdf: "/documents/form-pool-waiver.pdf",
      isDemoData: true,
    };

    addResidentRequest(record);
    setSubmittedRequest(record);
    setStep("submitted");
    setIsSubmitting(false);
  };

  return (
    <RequestShell
      title="Request Pool Access Card"
      subtitle="Digitized from the official 2022 TRACC Pool Access & Liability Waiver (form_pool.pdf). Review all 27 pool rules and complete the waiver."
      sourcePdfPath="/documents/form-pool-waiver.pdf"
      sourcePdfLabel="2022 Pool Waiver PDF"
      destinationEmail={destinationEmail}
      onFillSample={handleFillSample}
      step={step}
      onBackToEdit={() => setStep("edit")}
      onConfirmSubmit={handleConfirmSubmit}
      isSubmitting={isSubmitting}
      errors={errors}
      submittedRequest={submittedRequest}
      reviewItems={[
        { label: "Request Type", value: requestKind },
        { label: "Primary Homeowner", value: primaryOwnerName },
        { label: "Property Address", value: propertyAddress },
        { label: "Email / Phone", value: `${email} · ${phone}` },
        { label: "Children in Household", value: `${childrenCount}${childrenAges ? ` (Ages: ${childrenAges})` : ""}` },
        {
          label: "Additional Homeowners (Independent Signatures)",
          value:
            namedCoOwners.length > 0
              ? namedCoOwners.map((c) => `${c.name} (${c.email}) — Invite Pending`).join("\n")
              : "None listed",
        },
        {
          label: "Primary Signature (Simulated Demo)",
          value: `${primarySignature} on ${signatureDate}`,
        },
      ]}
      reviewNotice="Pool access is not automatically approved. HOA verification of good standing (assessments current) and signatures from all homeowners listed on the deed of trust are required before a key card is issued."
    >
      <form
        onSubmit={handleContinueReview}
        className="bg-white rounded-md border border-stone-200 p-6 sm:p-8 space-y-6"
      >
        {/* Flag historical reservation conflict */}
        <div className="p-3.5 rounded-md bg-sand-50 border border-sand-200 text-xs text-stone-700 leading-relaxed">
          <strong>Form Scope &amp; Policy Note:</strong> This form is for{" "}
          <strong>Pool Access Card / Tag</strong> requests and preserves the complete 2022 Standard
          Pool Rules and Indemnification language. For private pool parties, please use the{" "}
          <strong>Reserve the Pool</strong> service, which reflects the authoritative February 2026
          Pool Reservation Policy (the older reservation terms in Section II of the 2022 PDF are
          flagged for Board revision).
        </div>

        {/* Household Information */}
        <div className="space-y-4">
          <h2 className="text-base font-serif font-semibold text-stone-950 border-b border-stone-200 pb-2">
            1. Homeowner &amp; Household Information
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="pc-kind" className="block text-xs font-semibold text-stone-700 mb-1">
                Pool Access Card Request Type *
              </label>
              <select
                id="pc-kind"
                value={requestKind}
                onChange={(e) =>
                  setRequestKind(
                    e.target.value as "New Pool Access Card" | "Replacement Pool Access Card"
                  )
                }
                className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md bg-white"
              >
                <option value="New Pool Access Card">New Pool Access Card</option>
                <option value="Replacement Pool Access Card">Replacement Pool Access Card</option>
              </select>
            </div>
            <div>
              <label htmlFor="pc-owner" className="block text-xs font-semibold text-stone-700 mb-1">
                Primary Homeowner Name *
              </label>
              <input
                id="pc-owner"
                type="text"
                required
                value={primaryOwnerName}
                onChange={(e) => setPrimaryOwnerName(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md"
              />
            </div>
            <div>
              <label htmlFor="pc-addr" className="block text-xs font-semibold text-stone-700 mb-1">
                Property Address *
              </label>
              <input
                id="pc-addr"
                type="text"
                required
                value={propertyAddress}
                onChange={(e) => setPropertyAddress(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md"
              />
            </div>
            <div>
              <label htmlFor="pc-email" className="block text-xs font-semibold text-stone-700 mb-1">
                Email Address *
              </label>
              <input
                id="pc-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md"
              />
            </div>
            <div>
              <label htmlFor="pc-phone" className="block text-xs font-semibold text-stone-700 mb-1">
                Contact Telephone Number *
              </label>
              <input
                id="pc-phone"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="pc-kids" className="block text-xs font-semibold text-stone-700 mb-1">
                  # of Children
                </label>
                <input
                  id="pc-kids"
                  type="number"
                  min={0}
                  max={15}
                  value={childrenCount}
                  onChange={(e) => setChildrenCount(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md"
                />
              </div>
              <div>
                <label htmlFor="pc-ages" className="block text-xs font-semibold text-stone-700 mb-1">
                  Ages of Children
                </label>
                <input
                  id="pc-ages"
                  type="text"
                  value={childrenAges}
                  onChange={(e) => setChildrenAges(e.target.value)}
                  placeholder="e.g., 7, 11"
                  className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Complete 27 Standard Pool Rules */}
        <div className="space-y-3">
          <button
            type="button"
            onClick={() => setRulesExpanded((p) => !p)}
            className="w-full flex items-center justify-between text-left border-b border-stone-200 pb-2 cursor-pointer"
          >
            <h2 className="text-base font-serif font-semibold text-stone-950">
              2. Standard Pool Rules &amp; Regulations (All 27 Official Rules)
            </h2>
            {rulesExpanded ? (
              <ChevronUp className="w-4 h-4 text-stone-500" />
            ) : (
              <ChevronDown className="w-4 h-4 text-stone-500" />
            )}
          </button>

          {rulesExpanded && (
            <div className="max-h-72 overflow-y-auto p-4 rounded-md bg-stone-50 border border-stone-200 space-y-2 text-xs text-stone-700 leading-relaxed">
              <ol className="list-decimal pl-5 space-y-1.5">
                {POOL_STANDARD_RULES.map((rule, idx) => (
                  <li key={idx} className={idx === 0 ? "font-semibold text-stone-950" : ""}>
                    {rule}
                  </li>
                ))}
              </ol>
            </div>
          )}

          <label className="flex items-start gap-2.5 text-sm text-stone-900 cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={acknowledgedRules}
              onChange={(e) => setAcknowledgedRules(e.target.checked)}
              className="mt-1"
            />
            <span>
              I have read and agree to abide by all 27 TRACC Standard Pool Rules &amp; Regulations. *
            </span>
          </label>
        </div>

        {/* Verbatim Liability & Indemnification Language */}
        <div className="space-y-3">
          <h2 className="text-base font-serif font-semibold text-stone-950 border-b border-stone-200 pb-2">
            3. Liability Waiver &amp; Indemnification
          </h2>
          <div className="p-4 rounded-md bg-stone-50 border border-stone-300 text-xs text-stone-900 italic font-medium leading-relaxed">
            {POOL_WAIVER_INDEMNIFICATION}
          </div>
          <label className="flex items-start gap-2.5 text-sm text-stone-900 cursor-pointer">
            <input
              type="checkbox"
              checked={acknowledgedWaiver}
              onChange={(e) => setAcknowledgedWaiver(e.target.checked)}
              className="mt-1"
            />
            <span>
              I acknowledge and agree to the Liability Waiver and Indemnification terms above. *
            </span>
          </label>
        </div>

        {/* Multi-Homeowner Signature Workflow */}
        <div className="space-y-4">
          <div className="border-b border-stone-200 pb-2">
            <h2 className="text-base font-serif font-semibold text-stone-950">
              4. Homeowner Signatures (All Owners on Deed Required)
            </h2>
            <p className="text-xs text-stone-600 mt-0.5">{POOL_WAIVER_MULTI_OWNER_NOTE}</p>
          </div>

          <div className="p-3.5 rounded bg-amber-50 border border-amber-200 flex items-start gap-2 text-xs text-amber-950">
            <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <span>
              <strong>Independent Signatures Required (Simulated Demo):</strong> One homeowner may
              never sign on behalf of another owner. You sign for yourself below; any additional
              homeowners on the deed receive an independent signature link in production (simulated
              here). This demonstration does not produce legally verified e-signatures.
            </span>
          </div>

          {/* Primary Owner Signature */}
          <div className="p-4 rounded-md bg-stone-50 border border-stone-200 grid grid-cols-1 sm:grid-cols-12 gap-4">
            <div className="sm:col-span-8">
              <label htmlFor="pc-sig" className="block text-xs font-semibold text-stone-700 mb-1">
                Primary Homeowner Electronic Signature (Type Full Name) *
              </label>
              <input
                id="pc-sig"
                type="text"
                required
                value={primarySignature}
                onChange={(e) => setPrimarySignature(e.target.value)}
                placeholder="Type your full name"
                className="w-full px-3 py-2 text-sm font-serif italic border border-stone-300 rounded-md bg-white"
              />
            </div>
            <div className="sm:col-span-4">
              <label htmlFor="pc-sigdate" className="block text-xs font-semibold text-stone-700 mb-1">
                Signature Date *
              </label>
              <input
                id="pc-sigdate"
                type="date"
                required
                value={signatureDate}
                onChange={(e) => setSignatureDate(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md bg-white"
              />
            </div>
          </div>

          {/* Additional Co-Owners (Dynamic 2nd, 3rd, 4th+ Homeowners) */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-stone-700">
                Additional Homeowners Listed on Deed of Trust (Optional)
              </span>
              <button
                type="button"
                onClick={addCoOwner}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-pine-50 hover:bg-pine-100 text-pine-900 border border-pine-200 text-xs font-semibold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Another Homeowner
              </button>
            </div>

            {coOwners.map((co, idx) => (
              <div
                key={co.id}
                className="p-4 rounded-md bg-white border border-stone-200 space-y-3"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-stone-800">
                    Homeowner #{idx + 2} (Independent Signature Required)
                  </span>
                  <button
                    type="button"
                    onClick={() => removeCoOwner(co.id)}
                    className="text-red-600 hover:text-red-800 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Remove
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={co.name}
                    onChange={(e) => updateCoOwner(co.id, "name", e.target.value)}
                    placeholder="Co-owner full name (leave blank if none)"
                    className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md"
                  />
                  <input
                    type="email"
                    value={co.email}
                    onChange={(e) => updateCoOwner(co.id, "email", e.target.value)}
                    placeholder="Co-owner independent email (@example.com)"
                    className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md"
                  />
                </div>
                {co.name.trim() && (
                  <div className="text-[11px] text-pine-800 flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5" />
                    Will queue an independent signature invitation for {co.name} (simulated in demo;
                    signature field locked to prevent signing on another owner&apos;s behalf).
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            className="px-6 py-2.5 rounded-md bg-pine-800 hover:bg-pine-900 text-white text-sm font-semibold cursor-pointer"
          >
            Review Pool Card Request →
          </button>
        </div>
      </form>
    </RequestShell>
  );
}
