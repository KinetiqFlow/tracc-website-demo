"use client";

import React, { useState } from "react";
import { Paperclip, AlertTriangle, Trash2 } from "lucide-react";
import { RequestShell, generateReferenceNumber } from "./RequestShell";
import { useDemo } from "@/lib/store";
import { emailService, getDestinationEmail } from "@/lib/email-service";
import {
  ARC_ACKNOWLEDGMENT_TEXT,
  ARC_MATERIALS_RETURN_NOTICE,
  ARC_POOL_DEPOSIT_NOTICE,
} from "@/lib/form-source-content";
import type { RequestAttachmentMeta, ResidentRequest } from "@/lib/types";

const ATTACHMENT_CATEGORIES = [
  "Elevation Drawing (Front & Side)",
  "Brochure (if available)",
  "Lot Survey (Drawn to Scale)",
  "Exterior Material Samples / Photos",
  "Additional Supporting Information",
];

const IMPROVEMENT_TYPES = [
  "Roof Replacement",
  "Fence Replacement / Modification",
  "Exterior Paint / Siding",
  "Patio Cover / Pergola / Outdoor Kitchen",
  "Swimming Pool Construction ($1,000 Damage Deposit)",
  "Room Addition / Structural Modification",
  "Landscaping / Hardscaping / Driveway",
  "Other Exterior Improvement",
];

export function ArcModificationForm() {
  const { state, addResidentRequest } = useDemo();
  const [ownerName, setOwnerName] = useState("");
  const [mailingAddress, setMailingAddress] = useState("");
  const [propertyAddress, setPropertyAddress] = useState("");
  const [email, setEmail] = useState("");
  const [daytimePhone, setDaytimePhone] = useState("");
  const [alternatePhone, setAlternatePhone] = useState("");
  const [section, setSection] = useState("");
  const [block, setBlock] = useState("");
  const [lot, setLot] = useState("");

  const [contractorName, setContractorName] = useState("");
  const [contractorAddress, setContractorAddress] = useState("");
  const [contractorPhone, setContractorPhone] = useState("");
  const [contractorFax, setContractorFax] = useState("");
  const [allowContactContractor, setAllowContactContractor] = useState<"Yes" | "No">("Yes");

  const [improvementType, setImprovementType] = useState(IMPROVEMENT_TYPES[0]);
  const [description, setDescription] = useState("");
  const [startDate, setStartDate] = useState("");
  const [completionDate, setCompletionDate] = useState("");
  const [attachments, setAttachments] = useState<RequestAttachmentMeta[]>([]);

  const [acknowledgedArc, setAcknowledgedArc] = useState(false);
  const [signature, setSignature] = useState("");
  const [signatureDate, setSignatureDate] = useState(() => new Date().toISOString().slice(0, 10));

  const [step, setStep] = useState<"edit" | "review" | "submitted">("edit");
  const [errors, setErrors] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedRequest, setSubmittedRequest] = useState<ResidentRequest | null>(null);

  const destinationEmail = getDestinationEmail("arc_modification", state.emailRouting);
  const isPoolProject = improvementType.toLowerCase().includes("pool");

  const handleFillSample = () => {
    setOwnerName("David Whitaker (Demo)");
    setMailingAddress("14522 Willow Bend Way, Cypress, TX 77429");
    setPropertyAddress("14522 Willow Bend Way");
    setEmail("david.whitaker.demo@example.com");
    setDaytimePhone("(281) 555-7102");
    setAlternatePhone("(281) 555-7103");
    setSection("1");
    setBlock("3");
    setLot("12");
    setContractorName("Cypress Exterior Craft LLC (Demo)");
    setContractorAddress("12300 Spring Cypress Rd, Cypress, TX 77429");
    setContractorPhone("(281) 555-9044");
    setAllowContactContractor("Yes");
    setImprovementType("Patio Cover / Pergola / Outdoor Kitchen");
    setDescription(
      "Constructing a 16x20 cedar patio cover attached to rear elevation with matching weathered-wood architectural shingles and brick column bases."
    );
    setStartDate("2027-02-01");
    setCompletionDate("2027-03-05");
    setAttachments([
      {
        id: "att-s1",
        category: "Elevation Drawing (Front & Side)",
        fileName: "rear-patio-elevations-demo.pdf",
        fileSize: "380 KB",
      },
      {
        id: "att-s2",
        category: "Lot Survey (Drawn to Scale)",
        fileName: "lot-survey-scale-demo.pdf",
        fileSize: "520 KB",
      },
    ]);
    setAcknowledgedArc(true);
    setSignature("David Whitaker (Demo)");
    setSignatureDate(new Date().toISOString().slice(0, 10));
    setErrors([]);
  };

  const handleFilePick = (category: string, files: FileList | null) => {
    if (!files || files.length === 0) return;
    const f = files[0];
    const sizeKb = Math.max(1, Math.round(f.size / 1024));
    setAttachments((prev) => [
      ...prev,
      {
        id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        category,
        fileName: f.name,
        fileSize: `${sizeKb} KB`,
      },
    ]);
  };

  const removeAttachment = (id: string) => {
    setAttachments((prev) => prev.filter((a) => a.id !== id));
  };

  const validate = () => {
    const errs: string[] = [];
    if (!ownerName.trim()) errs.push("Owner name is required.");
    if (!propertyAddress.trim()) errs.push("Property address is required.");
    if (!email.trim() || !email.includes("@")) errs.push("A valid email address is required.");
    if (!daytimePhone.trim()) errs.push("Daytime phone number is required.");
    if (!description.trim()) errs.push("Please provide a detailed project description.");
    if (!startDate || !completionDate)
      errs.push("Proposed start date and completion date are required.");
    if (startDate && completionDate && completionDate < startDate)
      errs.push("Proposed completion date cannot be earlier than the start date.");
    if (!acknowledgedArc)
      errs.push("You must acknowledge the 30-day ARC review period, resubmission, and permit terms.");
    if (!signature.trim()) errs.push("Owner electronic signature is required.");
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

    const details: Record<string, string> = {
      "Owner Mailing Address": mailingAddress.trim() || propertyAddress.trim(),
      "Alternate Phone": alternatePhone.trim() || "None",
      "Legal Description":
        section || block || lot
          ? `Section ${section || "—"}, Block ${block || "—"}, Lot ${lot || "—"}`
          : "Not provided",
      "Contractor": contractorName.trim()
        ? `${contractorName.trim()} (${contractorPhone.trim() || "No phone"})`
        : "Self / Not listed",
      "Permission to Contact Contractor": contractorName.trim() ? allowContactContractor : "N/A",
      "Type of Proposed Improvement": improvementType,
      "Proposed Schedule": `${startDate} to ${completionDate}`,
      "Pool Construction ($1,000 Damage Deposit)": isPoolProject
        ? "APPLICABLE — $1,000.00 damage deposit payable to Association; owner responsible for scheduling final inspection"
        : "Not applicable (non-pool improvement)",
      "Detailed Project Description": description.trim(),
      "ARC 30-Day Review & Permit Acknowledgment": "Acknowledged",
      "Owner Signature (Simulated Demo)": `${signature.trim()} on ${signatureDate} (simulated, not legally verified)`,
      "Construction Notice":
        "Submitting this application does NOT constitute approval to begin construction.",
    };

    const emails = emailService.buildRequestEmails({
      referenceNumber: ref,
      type: "arc_modification",
      typeLabel: "Architectural Modification Request",
      homeownerName: ownerName.trim(),
      propertyAddress: propertyAddress.trim(),
      email: email.trim(),
      phone: daytimePhone.trim(),
      submittedAt: now,
      details,
      attachments,
      routing: state.emailRouting,
    });

    const record: ResidentRequest = {
      id: `req-${Date.now()}`,
      referenceNumber: ref,
      type: "arc_modification",
      typeLabel: "Architectural Modification Request",
      homeownerName: ownerName.trim(),
      propertyAddress: propertyAddress.trim(),
      email: email.trim(),
      phone: daytimePhone.trim(),
      submittedAt: now,
      status: "New",
      assignedTo: "Architectural Review Committee (ARC)",
      summary: `${improvementType} (${startDate} – ${completionDate})`,
      details,
      hoaOfficeFields: {
        "Date Application Received": now.slice(0, 10),
        "Date Application Processed": "Pending",
        "Need More Information Letter Mailed": "N/A",
      },
      attachments,
      boardEmailPreview: emails.boardEmail,
      homeownerEmailPreview: emails.homeownerEmail,
      internalNotes: [],
      activityHistory: [
        {
          id: `hist-${Date.now()}`,
          timestamp: now,
          actor: ownerName.trim(),
          summary: `Submitted ARC Modification Request (${ref}) — routed to ${destinationEmail}`,
        },
      ],
      sourceFormPdf: "/documents/form-arc-review.pdf",
      isDemoData: true,
    };

    addResidentRequest(record);
    setSubmittedRequest(record);
    setStep("submitted");
    setIsSubmitting(false);
  };

  return (
    <RequestShell
      title="Architectural Modification Request (ARC)"
      subtitle="Digitized from the official TRACC Application for Modification (form_acc-rev1.pdf). Currently configured to route to the ARC mailbox."
      sourcePdfPath="/documents/form-arc-review.pdf"
      sourcePdfLabel="Original ARC PDF"
      destinationEmail={destinationEmail}
      onFillSample={handleFillSample}
      step={step}
      onBackToEdit={() => setStep("edit")}
      onConfirmSubmit={handleConfirmSubmit}
      isSubmitting={isSubmitting}
      errors={errors}
      submittedRequest={submittedRequest}
      reviewItems={[
        { label: "Owner Name", value: ownerName },
        { label: "Property Address", value: propertyAddress },
        { label: "Mailing Address", value: mailingAddress || propertyAddress },
        { label: "Email & Phones", value: `${email} · Day: ${daytimePhone}${alternatePhone ? ` · Alt: ${alternatePhone}` : ""}` },
        { label: "Section / Block / Lot", value: section || block || lot ? `Sec ${section || "—"}, Blk ${block || "—"}, Lot ${lot || "—"}` : "Not provided" },
        { label: "Contractor", value: contractorName ? `${contractorName} (${contractorPhone || "No phone"}) · May Contact: ${allowContactContractor}` : "Not listed" },
        { label: "Improvement Type", value: improvementType },
        { label: "Proposed Dates", value: `${startDate} to ${completionDate}` },
        { label: "Project Description", value: description },
        { label: "Signature (Simulated Demo)", value: `${signature} on ${signatureDate}` },
      ]}
      reviewAttachments={attachments.map((a) => `${a.category}: ${a.fileName} (${a.fileSize})`)}
      reviewNotice={`Submitting this form does NOT constitute approval to begin construction. The ARC has up to 30 days to review complete applications. Configured routing: ${destinationEmail}.`}
    >
      <form
        onSubmit={handleContinueReview}
        className="bg-white rounded-md border border-stone-200 p-6 sm:p-8 space-y-6"
      >
        {/* Owner & Property */}
        <div className="space-y-4">
          <h2 className="text-base font-serif font-semibold text-stone-950 border-b border-stone-200 pb-2">
            1. Owner &amp; Property Information
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="arc-owner" className="block text-xs font-semibold text-stone-700 mb-1">
                Owner&apos;s Name *
              </label>
              <input
                id="arc-owner"
                type="text"
                required
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md"
              />
            </div>
            <div>
              <label htmlFor="arc-email" className="block text-xs font-semibold text-stone-700 mb-1">
                Email Address *
              </label>
              <input
                id="arc-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md"
              />
            </div>
            <div>
              <label htmlFor="arc-prop" className="block text-xs font-semibold text-stone-700 mb-1">
                Property Street Address *
              </label>
              <input
                id="arc-prop"
                type="text"
                required
                value={propertyAddress}
                onChange={(e) => setPropertyAddress(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md"
              />
            </div>
            <div>
              <label htmlFor="arc-mail" className="block text-xs font-semibold text-stone-700 mb-1">
                Owner&apos;s Mailing Address (if different)
              </label>
              <input
                id="arc-mail"
                type="text"
                value={mailingAddress}
                onChange={(e) => setMailingAddress(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md"
              />
            </div>
            <div>
              <label htmlFor="arc-dayph" className="block text-xs font-semibold text-stone-700 mb-1">
                Daytime Phone Number *
              </label>
              <input
                id="arc-dayph"
                type="tel"
                required
                value={daytimePhone}
                onChange={(e) => setDaytimePhone(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md"
              />
            </div>
            <div>
              <label htmlFor="arc-altph" className="block text-xs font-semibold text-stone-700 mb-1">
                Alternate Phone Number
              </label>
              <input
                id="arc-altph"
                type="tel"
                value={alternatePhone}
                onChange={(e) => setAlternatePhone(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label htmlFor="arc-sec" className="block text-xs font-semibold text-stone-700 mb-1">
                Section (if known)
              </label>
              <input
                id="arc-sec"
                type="text"
                value={section}
                onChange={(e) => setSection(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md"
              />
            </div>
            <div>
              <label htmlFor="arc-blk" className="block text-xs font-semibold text-stone-700 mb-1">
                Block (if known)
              </label>
              <input
                id="arc-blk"
                type="text"
                value={block}
                onChange={(e) => setBlock(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md"
              />
            </div>
            <div>
              <label htmlFor="arc-lot" className="block text-xs font-semibold text-stone-700 mb-1">
                Lot (if known)
              </label>
              <input
                id="arc-lot"
                type="text"
                value={lot}
                onChange={(e) => setLot(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md"
              />
            </div>
          </div>
        </div>

        {/* Contractor Information */}
        <div className="space-y-4">
          <h2 className="text-base font-serif font-semibold text-stone-950 border-b border-stone-200 pb-2">
            2. Contractor Information (If Applicable)
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="arc-cname" className="block text-xs font-semibold text-stone-700 mb-1">
                Contractor Name
              </label>
              <input
                id="arc-cname"
                type="text"
                value={contractorName}
                onChange={(e) => setContractorName(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md"
              />
            </div>
            <div>
              <label htmlFor="arc-cphone" className="block text-xs font-semibold text-stone-700 mb-1">
                Contractor Phone
              </label>
              <input
                id="arc-cphone"
                type="tel"
                value={contractorPhone}
                onChange={(e) => setContractorPhone(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md"
              />
            </div>
            <div>
              <label htmlFor="arc-caddr" className="block text-xs font-semibold text-stone-700 mb-1">
                Contractor Address
              </label>
              <input
                id="arc-caddr"
                type="text"
                value={contractorAddress}
                onChange={(e) => setContractorAddress(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md"
              />
            </div>
            <div>
              <label htmlFor="arc-cfax" className="block text-xs font-semibold text-stone-700 mb-1">
                Contractor Fax / Alternate Contact
              </label>
              <input
                id="arc-cfax"
                type="text"
                value={contractorFax}
                onChange={(e) => setContractorFax(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md"
              />
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs text-stone-800">
            <span className="font-semibold">
              May the ARC contact your contractor with questions regarding your submission?
            </span>
            {(["Yes", "No"] as const).map((val) => (
              <label key={val} className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  name="contactContractor"
                  checked={allowContactContractor === val}
                  onChange={() => setAllowContactContractor(val)}
                />
                {val}
              </label>
            ))}
          </div>
        </div>

        {/* Improvement Details & Pool Deposit Notice */}
        <div className="space-y-4">
          <h2 className="text-base font-serif font-semibold text-stone-950 border-b border-stone-200 pb-2">
            3. Proposed Improvement &amp; Schedule
          </h2>
          <div>
            <label htmlFor="arc-type" className="block text-xs font-semibold text-stone-700 mb-1">
              Type of Proposed Improvement *
            </label>
            <select
              id="arc-type"
              value={improvementType}
              onChange={(e) => setImprovementType(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md bg-white"
            >
              {IMPROVEMENT_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div
            className={`p-4 rounded-md border text-xs leading-relaxed ${
              isPoolProject
                ? "bg-amber-50 border-amber-300 text-amber-950 font-medium"
                : "bg-stone-50 border-stone-200 text-stone-700"
            }`}
          >
            <div className="flex items-start gap-2">
              <AlertTriangle
                className={`w-4 h-4 shrink-0 mt-0.5 ${
                  isPoolProject ? "text-amber-700" : "text-stone-500"
                }`}
              />
              <span>
                <strong>Pool Construction Requirement:</strong> {ARC_POOL_DEPOSIT_NOTICE}
              </span>
            </div>
          </div>

          <div>
            <label htmlFor="arc-desc" className="block text-xs font-semibold text-stone-700 mb-1">
              Detailed Project Description &amp; Special Construction Notes *
            </label>
            <textarea
              id="arc-desc"
              rows={4}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe dimensions, materials, colors, location on lot, and any special construction details..."
              className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="arc-start" className="block text-xs font-semibold text-stone-700 mb-1">
                Proposed Start Date *
              </label>
              <input
                id="arc-start"
                type="date"
                required
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md"
              />
            </div>
            <div>
              <label htmlFor="arc-end" className="block text-xs font-semibold text-stone-700 mb-1">
                Proposed Completion Date *
              </label>
              <input
                id="arc-end"
                type="date"
                required
                value={completionDate}
                onChange={(e) => setCompletionDate(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md"
              />
            </div>
          </div>
        </div>

        {/* Supporting Documents & Attachments */}
        <div className="space-y-3">
          <h2 className="text-base font-serif font-semibold text-stone-950 border-b border-stone-200 pb-2">
            4. Supporting Drawings, Surveys &amp; Material Samples
          </h2>
          <p className="text-xs text-stone-600 leading-relaxed">
            Attach supporting files below (simulated metadata only in this demo—do not upload
            private files). <strong>Important:</strong> Photos of exterior materials assist initial
            review, but do not automatically replace physical material samples unless approved by
            the ARC. <em>{ARC_MATERIALS_RETURN_NOTICE}</em>
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {ATTACHMENT_CATEGORIES.map((cat) => (
              <label
                key={cat}
                className="p-3 rounded-md bg-stone-50 hover:bg-stone-100 border border-stone-200 flex items-center justify-between gap-2 cursor-pointer text-xs"
              >
                <span className="font-medium text-stone-800 flex items-center gap-1.5">
                  <Paperclip className="w-3.5 h-3.5 text-pine-800 shrink-0" />
                  {cat}
                </span>
                <span className="px-2 py-1 rounded bg-white border border-stone-300 text-[11px] font-semibold text-stone-700 shrink-0">
                  Select File
                </span>
                <input
                  type="file"
                  className="sr-only"
                  onChange={(e) => {
                    handleFilePick(cat, e.target.files);
                    e.target.value = "";
                  }}
                />
              </label>
            ))}
          </div>

          {attachments.length > 0 && (
            <ul className="space-y-1.5 pt-1">
              {attachments.map((att) => (
                <li
                  key={att.id}
                  className="px-3 py-2 rounded bg-pine-50 border border-pine-100 flex items-center justify-between text-xs text-pine-950"
                >
                  <span>
                    <strong>{att.category}:</strong> {att.fileName} ({att.fileSize})
                  </span>
                  <button
                    type="button"
                    onClick={() => removeAttachment(att.id)}
                    className="text-red-600 hover:text-red-800 p-1 cursor-pointer"
                    aria-label={`Remove ${att.fileName}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Official Acknowledgment & Signature */}
        <div className="space-y-4">
          <h2 className="text-base font-serif font-semibold text-stone-950 border-b border-stone-200 pb-2">
            5. Official ARC Application Acknowledgment &amp; Signature
          </h2>
          <div className="p-4 rounded-md bg-stone-50 border border-stone-300 text-xs text-stone-800 leading-relaxed">
            {ARC_ACKNOWLEDGMENT_TEXT}
          </div>
          <label className="flex items-start gap-2.5 text-sm text-stone-900 cursor-pointer">
            <input
              type="checkbox"
              checked={acknowledgedArc}
              onChange={(e) => setAcknowledgedArc(e.target.checked)}
              className="mt-1"
            />
            <span>
              I agree to the terms above and understand that submitting this application does not
              constitute approval to begin construction. *
            </span>
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
            <div className="sm:col-span-8">
              <label htmlFor="arc-sig" className="block text-xs font-semibold text-stone-700 mb-1">
                Owner Electronic Signature (Simulated Demo) *
              </label>
              <input
                id="arc-sig"
                type="text"
                required
                value={signature}
                onChange={(e) => setSignature(e.target.value)}
                placeholder="Type your full name"
                className="w-full px-3 py-2 text-sm font-serif italic border border-stone-300 rounded-md"
              />
            </div>
            <div className="sm:col-span-4">
              <label htmlFor="arc-sigdate" className="block text-xs font-semibold text-stone-700 mb-1">
                Date *
              </label>
              <input
                id="arc-sigdate"
                type="date"
                required
                value={signatureDate}
                onChange={(e) => setSignatureDate(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md"
              />
            </div>
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            className="px-6 py-2.5 rounded-md bg-pine-800 hover:bg-pine-900 text-white text-sm font-semibold cursor-pointer"
          >
            Review ARC Application →
          </button>
        </div>
      </form>
    </RequestShell>
  );
}
