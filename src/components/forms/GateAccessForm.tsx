"use client";

import React, { useState } from "react";
import { Lock } from "lucide-react";
import { RequestShell, generateReferenceNumber, makeDemoId } from "./RequestShell";
import { useDemo } from "@/lib/store";
import { emailService, getDestinationEmail } from "@/lib/email-service";
import type { ResidentRequest } from "@/lib/types";

type GateChangeType =
  | "change_code"
  | "callbox_listing"
  | "callbox_phone"
  | "deactivate_transmitter"
  | "other";

const CHANGE_OPTIONS: { id: GateChangeType; label: string }[] = [
  { id: "change_code", label: "Change personal gate access code (4–8 digits)" },
  { id: "callbox_listing", label: "Update call box directory listing (Yes / No)" },
  { id: "callbox_phone", label: "Update call box linked telephone number" },
  { id: "deactivate_transmitter", label: "Remove or deactivate a transmitter" },
  { id: "other", label: "Other gate access request" },
];

export function GateAccessForm() {
  const { state, addResidentRequest } = useDemo();
  const [homeownerName, setHomeownerName] = useState("");
  const [propertyAddress, setPropertyAddress] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [changeType, setChangeType] = useState<GateChangeType>("change_code");

  // Conditional fields
  const [fictionalGateCode, setFictionalGateCode] = useState("");
  const [callboxListed, setCallboxListed] = useState<"Yes" | "No">("Yes");
  const [callboxDisplayName, setCallboxDisplayName] = useState("");
  const [callboxPhone, setCallboxPhone] = useState("");
  const [deactivateTransmitterId, setDeactivateTransmitterId] = useState("");
  const [otherNotes, setOtherNotes] = useState("");

  const [step, setStep] = useState<"edit" | "review" | "submitted">("edit");
  const [errors, setErrors] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedRequest, setSubmittedRequest] = useState<ResidentRequest | null>(null);

  const destinationEmail = getDestinationEmail("gate_access", state.emailRouting);

  const handleFillSample = () => {
    setHomeownerName("Morgan Vance (Demo)");
    setPropertyAddress("14326 Timber Creek Ln");
    setEmail("morgan.vance.demo@example.com");
    setPhone("(281) 555-7721");
    setChangeType("change_code");
    setFictionalGateCode("482910");
    setCallboxListed("Yes");
    setCallboxDisplayName("Vance, M.");
    setCallboxPhone("(281) 555-7721");
    setDeactivateTransmitterId("39481");
    setOtherNotes("Demo gate access change request.");
    setErrors([]);
  };

  const validate = () => {
    const errs: string[] = [];
    if (!homeownerName.trim()) errs.push("Homeowner name is required.");
    if (!propertyAddress.trim()) errs.push("Property address is required.");
    if (!email.trim() || !email.includes("@")) errs.push("A valid email address is required.");
    if (!phone.trim()) errs.push("Contact phone number is required.");

    if (changeType === "change_code") {
      if (!/^\d{4,8}$/.test(fictionalGateCode.trim())) {
        errs.push(
          "Personal gate access code must be 4 to 8 numeric digits (use a fictional demo number only)."
        );
      }
    } else if (changeType === "callbox_phone") {
      if (!callboxPhone.trim()) errs.push("Please enter the telephone number to link to the call box.");
    } else if (changeType === "deactivate_transmitter") {
      if (!/^\d{5}$/.test(deactivateTransmitterId.trim())) {
        errs.push("Please provide the 5-digit transmitter ID from the white tag on the back of the remote.");
      }
    } else if (changeType === "other") {
      if (!otherNotes.trim()) errs.push("Please describe your gate access request.");
    }

    setErrors(errs);
    return errs.length === 0;
  };

  const handleContinueReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) setStep("review");
  };

  const selectedLabel =
    CHANGE_OPTIONS.find((o) => o.id === changeType)?.label || "Gate Access Change";

  const buildSanitizedDetails = (): Record<string, string> => {
    const details: Record<string, string> = {
      "Selected Gate Change": selectedLabel,
    };
    if (changeType === "change_code") {
      // NEVER persist, log, or email raw gate codes!
      details["Personal Gate Code (4–8 Digits)"] = `[REDACTED — ${fictionalGateCode.trim().length}-digit fictional demo code validated; never stored in browser storage or emailed]`;
      details["Production Security Handling"] =
        "In production, gate codes are encrypted server-side for authorized Gate Committee personnel only and omitted from ordinary notification emails.";
    } else if (changeType === "callbox_listing") {
      details["List Name in Gate Call Box Directory"] = callboxListed;
      if (callboxListed === "Yes" && callboxDisplayName.trim()) {
        details["Requested Directory Display Name"] = callboxDisplayName.trim();
      }
    } else if (changeType === "callbox_phone") {
      details["Linked Call Box Telephone Number"] = callboxPhone.trim();
    } else if (changeType === "deactivate_transmitter") {
      details["Transmitter ID to Deactivate (5-Digit)"] = deactivateTransmitterId.trim();
    } else {
      details["Request Description"] = otherNotes.trim();
    }
    if (otherNotes.trim() && changeType !== "other") {
      details["Additional Notes"] = otherNotes.trim();
    }
    return details;
  };

  const handleConfirmSubmit = () => {
    if (isSubmitting || submittedRequest) return;
    setIsSubmitting(true);
    const ref = generateReferenceNumber();
    const now = new Date().toISOString();
    const details = buildSanitizedDetails();

    // Clear fictional code from component state immediately after validation
    setFictionalGateCode("");

    const emails = emailService.buildRequestEmails({
      referenceNumber: ref,
      type: "gate_access",
      typeLabel: "Gate Access Change",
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
      id: makeDemoId("req"),
      referenceNumber: ref,
      type: "gate_access",
      typeLabel: "Gate Access Change",
      homeownerName: homeownerName.trim(),
      propertyAddress: propertyAddress.trim(),
      email: email.trim(),
      phone: phone.trim(),
      submittedAt: now,
      status: "New",
      assignedTo: "Josh Riche (Gate Committee)",
      summary: selectedLabel,
      details,
      attachments: [],
      boardEmailPreview: emails.boardEmail,
      homeownerEmailPreview: emails.homeownerEmail,
      internalNotes: [],
      activityHistory: [
        {
          id: makeDemoId("hist"),
          timestamp: now,
          actor: homeownerName.trim(),
          summary: `Submitted Gate Access Change (${ref}) — credentials safely redacted`,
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

  const reviewItems = [
    { label: "Homeowner Name", value: homeownerName },
    { label: "Property Address", value: propertyAddress },
    { label: "Email Address", value: email },
    { label: "Contact Phone", value: phone },
    ...Object.entries(buildSanitizedDetails()).map(([label, value]) => ({ label, value })),
  ];

  return (
    <RequestShell
      title="Update Gate Access"
      subtitle="Change your personal 4–8 digit gate code, update call box directory details, or deactivate a transmitter."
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
      reviewItems={reviewItems}
      reviewNotice="Submitting this request does NOT automatically modify the physical gate system. Gate credentials are never logged, persisted in browser storage, or transmitted in ordinary notification emails."
    >
      <form
        onSubmit={handleContinueReview}
        className="bg-white rounded-md border border-stone-200 p-6 sm:p-8 space-y-5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="ga-name" className="block text-xs font-semibold text-stone-700 mb-1">
              Homeowner Name *
            </label>
            <input
              id="ga-name"
              type="text"
              required
              value={homeownerName}
              onChange={(e) => setHomeownerName(e.target.value)}
              placeholder="e.g., Morgan Vance"
              className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md"
            />
          </div>
          <div>
            <label htmlFor="ga-addr" className="block text-xs font-semibold text-stone-700 mb-1">
              Property Address *
            </label>
            <input
              id="ga-addr"
              type="text"
              required
              value={propertyAddress}
              onChange={(e) => setPropertyAddress(e.target.value)}
              placeholder="e.g., 14326 Timber Creek Ln"
              className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md"
            />
          </div>
          <div>
            <label htmlFor="ga-email" className="block text-xs font-semibold text-stone-700 mb-1">
              Email Address *
            </label>
            <input
              id="ga-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md"
            />
          </div>
          <div>
            <label htmlFor="ga-phone" className="block text-xs font-semibold text-stone-700 mb-1">
              Contact Phone Number *
            </label>
            <input
              id="ga-phone"
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="(281) 555-7721"
              className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md"
            />
          </div>
        </div>

        {/* Request Type Selector */}
        <div>
          <label htmlFor="ga-type" className="block text-xs font-semibold text-stone-700 mb-1">
            What would you like to update? *
          </label>
          <select
            id="ga-type"
            value={changeType}
            onChange={(e) => setChangeType(e.target.value as GateChangeType)}
            className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md bg-white"
          >
            {CHANGE_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {/* Conditional Section */}
        <div className="p-4 rounded-md bg-stone-50 border border-stone-200 space-y-3">
          {changeType === "change_code" && (
            <>
              <div className="flex items-start gap-2 text-xs text-pine-950 bg-pine-50 border border-pine-100 p-3 rounded">
                <Lock className="w-4 h-4 text-pine-800 shrink-0 mt-0.5" />
                <span>
                  <strong>Security Notice:</strong> Enter a <strong>fictional 4–8 digit number</strong>{" "}
                  for this demonstration. Real gate codes must never be entered in this prototype;
                  values are redacted before storage and omitted from notification emails.
                </span>
              </div>
              <div>
                <label htmlFor="ga-code" className="block text-xs font-semibold text-stone-700 mb-1">
                  Requested Personal Gate Access Code (4 to 8 digits, fictional demo only) *
                </label>
                <input
                  id="ga-code"
                  type="text"
                  inputMode="numeric"
                  maxLength={8}
                  value={fictionalGateCode}
                  onChange={(e) => setFictionalGateCode(e.target.value.replace(/\D/g, ""))}
                  placeholder="e.g., 482910"
                  className="w-full sm:w-64 px-3 py-2 text-sm font-mono border border-stone-300 rounded-md bg-white"
                />
                <p className="mt-1 text-[11px] text-stone-500">
                  Per the official TRACC form: select a personal 4 to 8 digit code and use caution
                  in giving out your gate code.
                </p>
              </div>
            </>
          )}

          {changeType === "callbox_listing" && (
            <div className="space-y-3">
              <div>
                <span className="block text-xs font-semibold text-stone-700 mb-1.5">
                  Do you want your name listed on the Gate Call Box directory? *
                </span>
                <div className="flex gap-4 text-sm">
                  {(["Yes", "No"] as const).map((val) => (
                    <label key={val} className="inline-flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="radio"
                        name="callboxListed"
                        checked={callboxListed === val}
                        onChange={() => setCallboxListed(val)}
                      />
                      {val}
                    </label>
                  ))}
                </div>
              </div>
              {callboxListed === "Yes" && (
                <div>
                  <label
                    htmlFor="ga-cbname"
                    className="block text-xs font-semibold text-stone-700 mb-1"
                  >
                    Preferred Directory Name (e.g., Last, First Initial)
                  </label>
                  <input
                    id="ga-cbname"
                    type="text"
                    value={callboxDisplayName}
                    onChange={(e) => setCallboxDisplayName(e.target.value)}
                    placeholder="e.g., Vance, M."
                    className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md bg-white"
                  />
                </div>
              )}
            </div>
          )}

          {changeType === "callbox_phone" && (
            <div>
              <label htmlFor="ga-cbphone" className="block text-xs font-semibold text-stone-700 mb-1">
                Telephone Number Linked to Gate Call Box *
              </label>
              <input
                id="ga-cbphone"
                type="tel"
                value={callboxPhone}
                onChange={(e) => setCallboxPhone(e.target.value)}
                placeholder="(281) 555-7721"
                className="w-full sm:w-72 px-3 py-2 text-sm border border-stone-300 rounded-md bg-white"
              />
            </div>
          )}

          {changeType === "deactivate_transmitter" && (
            <div>
              <label htmlFor="ga-deact" className="block text-xs font-semibold text-stone-700 mb-1">
                5-Digit Transmitter ID Number to Remove / Deactivate *
              </label>
              <input
                id="ga-deact"
                type="text"
                inputMode="numeric"
                maxLength={5}
                value={deactivateTransmitterId}
                onChange={(e) => setDeactivateTransmitterId(e.target.value.replace(/\D/g, ""))}
                placeholder="e.g., 39481"
                className="w-full sm:w-56 px-3 py-2 text-sm font-mono border border-stone-300 rounded-md bg-white"
              />
            </div>
          )}

          {changeType === "other" && (
            <div>
              <label htmlFor="ga-other" className="block text-xs font-semibold text-stone-700 mb-1">
                Describe Your Gate Access Request *
              </label>
              <textarea
                id="ga-other"
                rows={3}
                value={otherNotes}
                onChange={(e) => setOtherNotes(e.target.value)}
                placeholder="Provide details for the Gate Committee..."
                className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md bg-white"
              />
            </div>
          )}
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
