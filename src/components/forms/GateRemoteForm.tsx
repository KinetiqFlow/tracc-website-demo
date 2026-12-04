"use client";

import React, { useState } from "react";
import { RequestShell, generateReferenceNumber } from "./RequestShell";
import { useDemo } from "@/lib/store";
import { emailService, getDestinationEmail } from "@/lib/email-service";
import type { ResidentRequest } from "@/lib/types";

const REQUEST_TYPES = [
  "New Transmitter",
  "Additional Transmitter",
  "Replacement Transmitter",
  "Lost Transmitter",
  "Damaged Transmitter",
];

export function GateRemoteForm() {
  const { state, addResidentRequest } = useDemo();
  const [homeownerName, setHomeownerName] = useState("");
  const [propertyAddress, setPropertyAddress] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [transmitterCount, setTransmitterCount] = useState("1");
  const [requestType, setRequestType] = useState(REQUEST_TYPES[0]);
  const [existingIds, setExistingIds] = useState("");
  const [comments, setComments] = useState("");

  const [step, setStep] = useState<"edit" | "review" | "submitted">("edit");
  const [errors, setErrors] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedRequest, setSubmittedRequest] = useState<ResidentRequest | null>(null);

  const destinationEmail = getDestinationEmail("gate_remote", state.emailRouting);

  const handleFillSample = () => {
    setHomeownerName("Jordan Caldwell (Demo)");
    setPropertyAddress("14218 Cypress Reserve Dr");
    setEmail("jordan.caldwell.demo@example.com");
    setPhone("(281) 555-3180");
    setTransmitterCount("1");
    setRequestType("Replacement Transmitter");
    setExistingIds("48219, 51904");
    setComments("Second vehicle clicker cracked; requesting replacement verification.");
    setErrors([]);
  };

  const validate = () => {
    const errs: string[] = [];
    if (!homeownerName.trim()) errs.push("Homeowner name is required.");
    if (!propertyAddress.trim()) errs.push("Property address is required.");
    if (!email.trim() || !email.includes("@")) errs.push("A valid email address is required.");
    if (!phone.trim()) errs.push("Contact phone number is required.");
    const countNum = Number(transmitterCount);
    if (!countNum || countNum < 1 || countNum > 4)
      errs.push("Number of transmitters requested must be between 1 and 4.");
    if (existingIds.trim()) {
      const tokens = existingIds.split(/[\s,]+/).filter(Boolean);
      const invalid = tokens.filter((t) => !/^\d{5}$/.test(t));
      if (invalid.length > 0) {
        errs.push(
          `Existing transmitter ID numbers must be 5-digit numbers from the white tag on the back of each remote (invalid: ${invalid.join(", ")}).`
        );
      }
    }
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
      "Request Type": `${requestType} (proposed usability category)`,
      "Number of Transmitters Requested": transmitterCount,
      "Existing 5-Digit Transmitter ID(s)": existingIds.trim() || "None listed",
      "Additional Comments": comments.trim() || "None",
      "Authorization Note":
        "Pending HOA Gate Committee review. Pricing & activation are confirmed by the HOA.",
    };

    const emails = emailService.buildRequestEmails({
      referenceNumber: ref,
      type: "gate_remote",
      typeLabel: "Gate Remote Request",
      homeownerName: homeownerName.trim(),
      propertyAddress: propertyAddress.trim(),
      email: email.trim(),
      phone: phone.trim(),
      submittedAt: now,
      details,
      attachments: [],
      routing: state.emailRouting,
    });

    const record: ResidentRequest = {
      id: `req-${Date.now()}`,
      referenceNumber: ref,
      type: "gate_remote",
      typeLabel: "Gate Remote Request",
      homeownerName: homeownerName.trim(),
      propertyAddress: propertyAddress.trim(),
      email: email.trim(),
      phone: phone.trim(),
      submittedAt: now,
      status: "New",
      assignedTo: "Josh Riche (Gate Committee)",
      summary: `${transmitterCount} ${requestType}${existingIds.trim() ? ` (Existing IDs: ${existingIds.trim()})` : ""}`,
      details,
      attachments: [],
      boardEmailPreview: emails.boardEmail,
      homeownerEmailPreview: emails.homeownerEmail,
      internalNotes: [],
      activityHistory: [
        {
          id: `hist-${Date.now()}`,
          timestamp: now,
          actor: homeownerName.trim(),
          summary: `Submitted Gate Remote Request (${ref})`,
        },
      ],
      sourceFormPdf: "/documents/form-homeowner-gate.pdf",
      isDemoData: true,
    };

    addResidentRequest(record);
    setSubmittedRequest(record);
    setStep("submitted");
    setIsSubmitting(false);
  };

  return (
    <RequestShell
      title="Request Gate Remote"
      subtitle="Request new, additional, or replacement hydraulic gate transmitters. Based on the official TRACC Homeowner & Gate Form."
      sourcePdfPath="/documents/form-homeowner-gate.pdf"
      sourcePdfLabel="Original Blank PDF"
      destinationEmail={destinationEmail}
      onFillSample={handleFillSample}
      step={step}
      onBackToEdit={() => setStep("edit")}
      onConfirmSubmit={handleConfirmSubmit}
      isSubmitting={isSubmitting}
      errors={errors}
      submittedRequest={submittedRequest}
      reviewItems={[
        { label: "Homeowner Name", value: homeownerName },
        { label: "Property Address", value: propertyAddress },
        { label: "Email Address", value: email },
        { label: "Contact Phone", value: phone },
        { label: "Request Type", value: requestType },
        { label: "Number of Transmitters", value: transmitterCount },
        { label: "Existing 5-Digit Transmitter IDs", value: existingIds || "None provided" },
        { label: "Additional Comments", value: comments || "None" },
      ]}
      reviewNotice="Submitting this request notifies the HOA Gate Committee for review. It does not automatically authorize, price, or activate a transmitter."
    >
      <form
        onSubmit={handleContinueReview}
        className="bg-white rounded-md border border-stone-200 p-6 sm:p-8 space-y-5"
      >
        <div className="p-3.5 rounded bg-stone-50 border border-stone-200 text-xs text-stone-600 leading-relaxed">
          <strong>Policy Note:</strong> Request categories below (new, additional, replacement,
          lost, damaged) are proposed usability enhancements. Transmitter availability, eligibility,
          and any applicable replacement fee are confirmed by the HOA Board upon review.
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="gr-name" className="block text-xs font-semibold text-stone-700 mb-1">
              Homeowner Name *
            </label>
            <input
              id="gr-name"
              type="text"
              required
              value={homeownerName}
              onChange={(e) => setHomeownerName(e.target.value)}
              placeholder="e.g., Jordan Caldwell"
              className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md"
            />
          </div>
          <div>
            <label htmlFor="gr-addr" className="block text-xs font-semibold text-stone-700 mb-1">
              Property Address *
            </label>
            <input
              id="gr-addr"
              type="text"
              required
              value={propertyAddress}
              onChange={(e) => setPropertyAddress(e.target.value)}
              placeholder="e.g., 14218 Cypress Reserve Dr"
              className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md"
            />
          </div>
          <div>
            <label htmlFor="gr-email" className="block text-xs font-semibold text-stone-700 mb-1">
              Email Address *
            </label>
            <input
              id="gr-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md"
            />
          </div>
          <div>
            <label htmlFor="gr-phone" className="block text-xs font-semibold text-stone-700 mb-1">
              Contact Phone Number *
            </label>
            <input
              id="gr-phone"
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="(281) 555-0199"
              className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="gr-type" className="block text-xs font-semibold text-stone-700 mb-1">
              Request Type *
            </label>
            <select
              id="gr-type"
              value={requestType}
              onChange={(e) => setRequestType(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md bg-white"
            >
              {REQUEST_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="gr-count" className="block text-xs font-semibold text-stone-700 mb-1">
              Number of Transmitters Requested *
            </label>
            <select
              id="gr-count"
              value={transmitterCount}
              onChange={(e) => setTransmitterCount(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md bg-white"
            >
              {["1", "2", "3", "4"].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="gr-ids" className="block text-xs font-semibold text-stone-700 mb-1">
            Existing 5-Digit Transmitter ID Number(s) (if applicable)
          </label>
          <input
            id="gr-ids"
            type="text"
            value={existingIds}
            onChange={(e) => setExistingIds(e.target.value)}
            placeholder="e.g., 48219, 51904"
            className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md"
          />
          <p className="mt-1 text-[11px] text-stone-500">
            Found on the white tag on the backside of your transmitter—helps ensure only active
            transmitters remain in the gate system.
          </p>
        </div>

        <div>
          <label htmlFor="gr-comments" className="block text-xs font-semibold text-stone-700 mb-1">
            Additional Comments
          </label>
          <textarea
            id="gr-comments"
            rows={3}
            value={comments}
            onChange={(e) => setComments(e.target.value)}
            placeholder="Any helpful context for the Gate Committee..."
            className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md"
          />
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            className="px-6 py-2.5 rounded-md bg-pine-800 hover:bg-pine-900 text-white text-sm font-semibold cursor-pointer"
          >
            Review Request →
          </button>
        </div>
      </form>
    </RequestShell>
  );
}
