"use client";

import React, { useState } from "react";
import { RequestShell, generateReferenceNumber } from "./RequestShell";
import { useDemo } from "@/lib/store";
import { emailService, getDestinationEmail } from "@/lib/email-service";
import { HOMEOWNER_GATE_CONFIDENTIALITY } from "@/lib/form-source-content";
import type { ResidentRequest } from "@/lib/types";

export function HomeownerInfoForm() {
  const { state, addResidentRequest } = useDemo();
  const [ownerName, setOwnerName] = useState("");
  const [spouseName, setSpouseName] = useState("");
  const [propertyAddress, setPropertyAddress] = useState("");
  const [block, setBlock] = useState("");
  const [lot, setLot] = useState("");
  const [homePhone, setHomePhone] = useState("");
  const [cellPhone, setCellPhone] = useState("");
  const [workPhone, setWorkPhone] = useState("");
  const [spousePhone, setSpousePhone] = useState("");
  const [primaryEmail, setPrimaryEmail] = useState("");
  const [additionalEmail, setAdditionalEmail] = useState("");
  const [emailUpdatesOptIn, setEmailUpdatesOptIn] = useState(true);
  const [publishNameAddress, setPublishNameAddress] = useState<"Yes" | "No">("Yes");
  const [publishPhone, setPublishPhone] = useState<"Yes" | "No">("No");

  const [step, setStep] = useState<"edit" | "review" | "submitted">("edit");
  const [errors, setErrors] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedRequest, setSubmittedRequest] = useState<ResidentRequest | null>(null);

  const destinationEmail = getDestinationEmail("homeowner_info", state.emailRouting);

  const handleFillSample = () => {
    setOwnerName("Claire Patterson (Demo)");
    setSpouseName("Nathan Patterson (Demo)");
    setPropertyAddress("14610 Preserve Oak Dr");
    setBlock("3");
    setLot("19");
    setHomePhone("(281) 555-2040");
    setCellPhone("(281) 555-8411");
    setWorkPhone("(713) 555-4902");
    setSpousePhone("(281) 555-8412");
    setPrimaryEmail("claire.patterson.demo@example.com");
    setAdditionalEmail("nathan.patterson.demo@example.com");
    setEmailUpdatesOptIn(true);
    setPublishNameAddress("Yes");
    setPublishPhone("No");
    setErrors([]);
  };

  const validate = () => {
    const errs: string[] = [];
    if (!ownerName.trim()) errs.push("Owner name is required.");
    if (!propertyAddress.trim()) errs.push("Property address is required.");
    if (!primaryEmail.trim() || !primaryEmail.includes("@"))
      errs.push("A valid primary email address is required.");
    if (!cellPhone.trim() && !homePhone.trim())
      errs.push("Please provide at least one contact telephone number (Cell or Home).");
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
      "Owner Name": ownerName.trim(),
      "Spouse / Additional Owner": spouseName.trim() || "None listed",
      "Block / Lot": block || lot ? `BLK ${block || "—"}, LOT ${lot || "—"}` : "Not provided",
      "Home Telephone": homePhone.trim() || "Not provided",
      "Cell Telephone": cellPhone.trim() || "Not provided",
      "Work Telephone": workPhone.trim() || "Not provided",
      "Additional Owner / Spouse Telephone": spousePhone.trim() || "Not provided",
      "Primary Email Address": primaryEmail.trim(),
      "Additional Email Address": additionalEmail.trim() || "None",
      "Neighborhood Email Updates & Newsletters": emailUpdatesOptIn ? "Opted In" : "Opted Out",
      "Publish Name & Address in Neighborhood-Only Directory": publishNameAddress,
      "Publish Phone Number in Neighborhood-Only Directory": publishPhone,
      "Verification Note":
        "Submitted as an update request requiring HOA verification before modifying master records.",
    };

    const emails = emailService.buildRequestEmails({
      referenceNumber: ref,
      type: "homeowner_info",
      typeLabel: "Homeowner Information Update",
      homeownerName: ownerName.trim(),
      propertyAddress: propertyAddress.trim(),
      email: primaryEmail.trim(),
      phone: cellPhone.trim() || homePhone.trim(),
      submittedAt: now,
      details,
      attachments: [],
      routing: state.emailRouting,
    });

    const record: ResidentRequest = {
      id: `req-${Date.now()}`,
      referenceNumber: ref,
      type: "homeowner_info",
      typeLabel: "Homeowner Information Update",
      homeownerName: ownerName.trim(),
      propertyAddress: propertyAddress.trim(),
      email: primaryEmail.trim(),
      phone: cellPhone.trim() || homePhone.trim(),
      submittedAt: now,
      status: "New",
      assignedTo: "Judy Fehnel (Communications)",
      summary: `Contact & directory preference update (Dir Name/Addr: ${publishNameAddress}, Dir Phone: ${publishPhone})`,
      details,
      attachments: [],
      boardEmailPreview: emails.boardEmail,
      homeownerEmailPreview: emails.homeownerEmail,
      internalNotes: [],
      activityHistory: [
        {
          id: `hist-${Date.now()}`,
          timestamp: now,
          actor: ownerName.trim(),
          summary: `Submitted Homeowner Information Update (${ref}) — pending HOA verification`,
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
      title="Update Homeowner Information"
      subtitle="Keep your household contact numbers, email preferences, and neighborhood-only directory choices current."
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
        { label: "Owner Name", value: ownerName },
        { label: "Spouse / Additional Owner", value: spouseName || "None" },
        { label: "Property Address", value: propertyAddress },
        { label: "Block / Lot", value: block || lot ? `BLK ${block || "—"}, LOT ${lot || "—"}` : "Not specified" },
        { label: "Home / Cell / Work Phone", value: [homePhone && `Home: ${homePhone}`, cellPhone && `Cell: ${cellPhone}`, workPhone && `Work: ${workPhone}`].filter(Boolean).join("\n") },
        { label: "Additional Owner Phone", value: spousePhone || "None" },
        { label: "Primary Email", value: primaryEmail },
        { label: "Additional Email", value: additionalEmail || "None" },
        { label: "Neighborhood Email Updates", value: emailUpdatesOptIn ? "Opted In" : "Opted Out" },
        { label: "Directory: Name & Address", value: publishNameAddress },
        { label: "Directory: Phone Number", value: publishPhone },
      ]}
      reviewNotice="Unverified submissions never overwrite verified HOA homeowner records or auto-publish to any directory. The Board reviews and verifies each update first."
    >
      <form
        onSubmit={handleContinueReview}
        className="bg-white rounded-md border border-stone-200 p-6 sm:p-8 space-y-6"
      >
        {/* Property & Owners */}
        <div className="space-y-4">
          <h2 className="text-base font-serif font-semibold text-stone-950 border-b border-stone-200 pb-2">
            Homeowner &amp; Property Details
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="hi-owner" className="block text-xs font-semibold text-stone-700 mb-1">
                Owner Name *
              </label>
              <input
                id="hi-owner"
                type="text"
                required
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md"
              />
            </div>
            <div>
              <label htmlFor="hi-spouse" className="block text-xs font-semibold text-stone-700 mb-1">
                Spouse / Additional Owner
              </label>
              <input
                id="hi-spouse"
                type="text"
                value={spouseName}
                onChange={(e) => setSpouseName(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
            <div className="sm:col-span-8">
              <label htmlFor="hi-addr" className="block text-xs font-semibold text-stone-700 mb-1">
                Property Street Address *
              </label>
              <input
                id="hi-addr"
                type="text"
                required
                value={propertyAddress}
                onChange={(e) => setPropertyAddress(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="hi-blk" className="block text-xs font-semibold text-stone-700 mb-1">
                Block (if known)
              </label>
              <input
                id="hi-blk"
                type="text"
                value={block}
                onChange={(e) => setBlock(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="hi-lot" className="block text-xs font-semibold text-stone-700 mb-1">
                Lot (if known)
              </label>
              <input
                id="hi-lot"
                type="text"
                value={lot}
                onChange={(e) => setLot(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md"
              />
            </div>
          </div>
        </div>

        {/* Telephones & Emails */}
        <div className="space-y-4">
          <h2 className="text-base font-serif font-semibold text-stone-950 border-b border-stone-200 pb-2">
            Telephone &amp; Email Contacts
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="hi-homeph" className="block text-xs font-semibold text-stone-700 mb-1">
                Home Telephone
              </label>
              <input
                id="hi-homeph"
                type="tel"
                value={homePhone}
                onChange={(e) => setHomePhone(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md"
              />
            </div>
            <div>
              <label htmlFor="hi-cellph" className="block text-xs font-semibold text-stone-700 mb-1">
                Cell Telephone *
              </label>
              <input
                id="hi-cellph"
                type="tel"
                value={cellPhone}
                onChange={(e) => setCellPhone(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md"
              />
            </div>
            <div>
              <label htmlFor="hi-workph" className="block text-xs font-semibold text-stone-700 mb-1">
                Work Telephone
              </label>
              <input
                id="hi-workph"
                type="tel"
                value={workPhone}
                onChange={(e) => setWorkPhone(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md"
              />
            </div>
            <div>
              <label htmlFor="hi-spouseph" className="block text-xs font-semibold text-stone-700 mb-1">
                Additional Owner / Spouse Telephone
              </label>
              <input
                id="hi-spouseph"
                type="tel"
                value={spousePhone}
                onChange={(e) => setSpousePhone(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md"
              />
            </div>
            <div>
              <label htmlFor="hi-email" className="block text-xs font-semibold text-stone-700 mb-1">
                Primary Email Address *
              </label>
              <input
                id="hi-email"
                type="email"
                required
                value={primaryEmail}
                onChange={(e) => setPrimaryEmail(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md"
              />
            </div>
            <div>
              <label htmlFor="hi-email2" className="block text-xs font-semibold text-stone-700 mb-1">
                Additional Email Address
              </label>
              <input
                id="hi-email2"
                type="email"
                value={additionalEmail}
                onChange={(e) => setAdditionalEmail(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md"
              />
            </div>
          </div>
        </div>

        {/* Communication & Separate Directory Consent Preferences */}
        <div className="space-y-4">
          <h2 className="text-base font-serif font-semibold text-stone-950 border-b border-stone-200 pb-2">
            Communication &amp; Directory Preferences
          </h2>
          <label className="flex items-start gap-2.5 text-sm text-stone-800 cursor-pointer">
            <input
              type="checkbox"
              checked={emailUpdatesOptIn}
              onChange={(e) => setEmailUpdatesOptIn(e.target.checked)}
              className="mt-1"
            />
            <span>
              I would like to receive neighborhood updates, activities, and newsletters via email.
            </span>
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            <div className="p-3.5 rounded bg-stone-50 border border-stone-200 space-y-2">
              <div className="text-xs font-semibold text-stone-800">
                Do you want your name and address published in a neighborhood-only directory?
              </div>
              <div className="flex gap-5 text-sm">
                {(["Yes", "No"] as const).map((val) => (
                  <label key={val} className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="radio"
                      name="pubNameAddr"
                      checked={publishNameAddress === val}
                      onChange={() => setPublishNameAddress(val)}
                    />
                    {val}
                  </label>
                ))}
              </div>
            </div>

            <div className="p-3.5 rounded bg-stone-50 border border-stone-200 space-y-2">
              <div className="text-xs font-semibold text-stone-800">
                Do you want your phone number published in a neighborhood-only directory?
              </div>
              <div className="flex gap-5 text-sm">
                {(["Yes", "No"] as const).map((val) => (
                  <label key={val} className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="radio"
                      name="pubPhone"
                      checked={publishPhone === val}
                      onChange={() => setPublishPhone(val)}
                    />
                    {val}
                  </label>
                ))}
              </div>
            </div>
          </div>

          <p className="text-xs text-stone-500 leading-relaxed bg-stone-50 p-3 rounded border border-stone-200">
            {HOMEOWNER_GATE_CONFIDENTIALITY}
          </p>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            className="px-6 py-2.5 rounded-md bg-pine-800 hover:bg-pine-900 text-white text-sm font-semibold cursor-pointer"
          >
            Review Update Request →
          </button>
        </div>
      </form>
    </RequestShell>
  );
}
