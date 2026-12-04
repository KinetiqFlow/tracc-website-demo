"use client";

import React, { useState, useMemo } from "react";
import { Calendar, DollarSign, AlertTriangle, CheckCircle2, Info } from "lucide-react";
import { RequestShell, generateReferenceNumber } from "./RequestShell";
import { useDemo } from "@/lib/store";
import { emailService, getDestinationEmail } from "@/lib/email-service";
import {
  SAMPLE_POOL_BOOKINGS,
  validatePoolReservation,
} from "@/lib/pool-reservation";
import type { ResidentRequest } from "@/lib/types";

export function PoolReservationForm() {
  const { state, addResidentRequest } = useDemo();
  const [date, setDate] = useState("2027-05-29");
  const [startTime, setStartTime] = useState("1:00 PM");
  const [hours, setHours] = useState(2);
  const [adults, setAdults] = useState("12");
  const [children, setChildren] = useState("8");
  const [homeownerName, setHomeownerName] = useState("");
  const [propertyAddress, setPropertyAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [eventDescription, setEventDescription] = useState("");
  const [acknowledgedRules, setAcknowledgedRules] = useState(false);

  const [step, setStep] = useState<"edit" | "review" | "submitted">("edit");
  const [errors, setErrors] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedRequest, setSubmittedRequest] = useState<ResidentRequest | null>(null);

  const destinationEmail = getDestinationEmail("pool_reservation", state.emailRouting);
  const todayIso = "2026-12-04";

  // Combine sample bookings with any approved demo pool reservations in the calendar
  const bookedDates = useMemo(() => {
    const fromCalendar = state.events
      .filter((e) => e.category === "Pool Reservations" && e.status === "scheduled")
      .map((e) => ({
        date: e.date,
        startTime: e.startTime,
        endTime: e.endTime,
        label: e.title,
      }));
    const seen = new Set(fromCalendar.map((b) => b.date));
    return [...fromCalendar, ...SAMPLE_POOL_BOOKINGS.filter((s) => !seen.has(s.date))].sort((a, b) =>
      a.date.localeCompare(b.date)
    );
  }, [state.events]);

  const validation = useMemo(
    () =>
      validatePoolReservation({
        dateIso: date,
        hours,
        todayIso,
        existingReservations: bookedDates,
      }),
    [date, hours, bookedDates]
  );

  // Compute end time display from start time + hours
  const endTimeDisplay = useMemo(() => {
    const match = startTime.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
    if (!match) return `${hours} hr(s) later`;
    let h = Number(match[1]);
    const m = match[2];
    const ap = match[3].toUpperCase();
    if (ap === "PM" && h !== 12) h += 12;
    if (ap === "AM" && h === 12) h = 0;
    const endH24 = (h + hours) % 24;
    const endAp = endH24 >= 12 ? "PM" : "AM";
    const endH12 = endH24 % 12 === 0 ? 12 : endH24 % 12;
    return `${endH12}:${m} ${endAp}`;
  }, [startTime, hours]);

  const handleFillSample = () => {
    setDate("2027-06-26");
    setStartTime("2:00 PM");
    setHours(3);
    setAdults("14");
    setChildren("10");
    setHomeownerName("Kevin Reynolds (Demo)");
    setPropertyAddress("14238 Cypress Reserve Dr");
    setPhone("(281) 555-4910");
    setEmail("kevin.reynolds.demo@example.com");
    setEventDescription("Family summer birthday swim gathering (Demo sample)");
    setAcknowledgedRules(true);
    setErrors([]);
  };

  const handleContinueReview = (e: React.FormEvent) => {
    e.preventDefault();
    const errs = [...validation.errors];
    if (!homeownerName.trim()) errs.push("Homeowner name is required.");
    if (!propertyAddress.trim()) errs.push("Property address is required.");
    if (!phone.trim()) errs.push("Contact telephone number is required.");
    if (!email.trim() || !email.includes("@")) errs.push("A valid email address is required.");
    if (!eventDescription.trim()) errs.push("Please describe the event or type of party.");
    if (!acknowledgedRules)
      errs.push("You must acknowledge that all applicable TRACC Pool Rules (including no alcohol) will be followed.");
    setErrors(errs);
    if (errs.length === 0) setStep("review");
  };

  const handleConfirmSubmit = () => {
    if (isSubmitting || submittedRequest) return;
    setIsSubmitting(true);
    const ref = generateReferenceNumber();
    const now = new Date().toISOString();

    const details: Record<string, string> = {
      "Requested Date": date,
      "Requested Time Window": `${startTime} – ${endTimeDisplay} (${hours} hour${hours > 1 ? "s" : ""})`,
      "Estimated Attendance": `${adults} adults, ${children} children`,
      "Event Description": eventDescription.trim(),
      "Estimated Rental Fee (Check #1)": `$${validation.fee.rentalFee} ($100 minimum for 2 hrs${validation.fee.additionalHourFee ? " + $50 for 3rd hr" : ""})`,
      "Refundable Deposit (Separate Check #2)": `$${validation.fee.refundableDeposit} (returned after Pool Committee post-event inspection)`,
      "Combined Two-Check Amount Upon Approval": `$${validation.fee.totalChecksAmount} (2 separate checks submitted after HOA approval)`,
      "Pool Rules Acknowledged": "Yes — All applicable TRACC Pool Rules (no alcohol, swim at own risk)",
      "Approval Status": "Pending HOA Pool Committee approval — availability is not guaranteed until approved and checks received",
    };

    const emails = emailService.buildRequestEmails({
      referenceNumber: ref,
      type: "pool_reservation",
      typeLabel: "Pool Reservation Request",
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
      type: "pool_reservation",
      typeLabel: "Pool Reservation Request",
      homeownerName: homeownerName.trim(),
      propertyAddress: propertyAddress.trim(),
      email: email.trim(),
      phone: phone.trim(),
      submittedAt: now,
      status: "New",
      assignedTo: "Steven Schaefer (Pool Committee)",
      summary: `${date} (${hours} hrs) — Est. $${validation.fee.rentalFee} rental + $${validation.fee.refundableDeposit} refundable deposit`,
      details,
      hoaOfficeFields: {
        "Fee Check Receipt Date": "Pending approval",
        "Refundable Deposit ($200 Separate Check)": "Pending approval",
      },
      attachments: [],
      boardEmailPreview: emails.boardEmail,
      homeownerEmailPreview: emails.homeownerEmail,
      internalNotes: [],
      activityHistory: [
        {
          id: `hist-${Date.now()}`,
          timestamp: now,
          actor: homeownerName.trim(),
          summary: `Submitted Pool Reservation Request (${ref}) for ${date}`,
        },
      ],
      sourceFormPdf: "/documents/form-pool-reservation-2026.pdf",
      isDemoData: true,
    };

    addResidentRequest(record);
    setSubmittedRequest(record);
    setStep("submitted");
    setIsSubmitting(false);
  };

  return (
    <RequestShell
      title="Reserve the Pool"
      subtitle="Submit a private resident pool reservation under the authoritative February 2026 TRACC Pool Reservation Policy."
      sourcePdfPath="/documents/form-pool-reservation-2026.pdf"
      sourcePdfLabel="Feb 2026 Reservation PDF"
      destinationEmail={destinationEmail}
      onFillSample={handleFillSample}
      step={step}
      onBackToEdit={() => setStep("edit")}
      onConfirmSubmit={handleConfirmSubmit}
      isSubmitting={isSubmitting}
      errors={errors}
      submittedRequest={submittedRequest}
      reviewItems={[
        { label: "Requested Date", value: date },
        { label: "Time & Duration", value: `${startTime} – ${endTimeDisplay} (${hours} hrs)` },
        { label: "Guests", value: `${adults} adults, ${children} children` },
        { label: "Homeowner", value: homeownerName },
        { label: "Property Address", value: propertyAddress },
        { label: "Contact", value: `${phone} · ${email}` },
        { label: "Event Description", value: eventDescription },
        {
          label: "Estimated Rental Fee (Check #1)",
          value: `$${validation.fee.rentalFee} (non-refundable rental fee)`,
        },
        {
          label: "Refundable Deposit (Separate Check #2)",
          value: `$${validation.fee.refundableDeposit} (returned after post-event inspection)`,
        },
        {
          label: "Total Two-Check Amount Upon Approval",
          value: `$${validation.fee.totalChecksAmount}`,
        },
      ]}
      reviewNotice="No online payment is collected. All reservations are first-come, first-served and remain Pending HOA Approval. Upon approval, two separate checks (rental fee + $200 refundable deposit) are required per the Board's approval email."
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleContinueReview}
          className="lg:col-span-8 bg-white rounded-md border border-stone-200 p-6 sm:p-8 space-y-5"
        >
          {/* Policy Conflict Transparency Notice */}
          <div className="p-3.5 rounded-md bg-pine-50 border border-pine-100 text-xs text-pine-950 flex items-start gap-2">
            <Info className="w-4 h-4 text-pine-800 shrink-0 mt-0.5" />
            <span>
              <strong>Authoritative February 2026 Rules Applied:</strong> Minimum 2 weeks&apos;
              notice, max 3 hours ($100 for 2 hrs, +$50 for 3rd hr, max $150), separate $200
              refundable deposit check, max 2/week (non-consecutive), max 1 per Fri–Sun weekend,
              and excluded holiday weekends (Good Friday, Easter, Memorial Day, Mother&apos;s Day,
              Father&apos;s Day, July 4th, Labor Day).
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="pr-date" className="block text-xs font-semibold text-stone-700 mb-1">
                Requested Date *
              </label>
              <input
                id="pr-date"
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md"
              />
            </div>
            <div>
              <label htmlFor="pr-start" className="block text-xs font-semibold text-stone-700 mb-1">
                Start Time *
              </label>
              <select
                id="pr-start"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md bg-white"
              >
                {[
                  "9:00 AM",
                  "10:00 AM",
                  "11:00 AM",
                  "12:00 PM",
                  "1:00 PM",
                  "2:00 PM",
                  "3:00 PM",
                  "4:00 PM",
                  "5:00 PM",
                  "6:00 PM",
                ].map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="pr-hours" className="block text-xs font-semibold text-stone-700 mb-1">
                Duration (Max 3 hrs) *
              </label>
              <select
                id="pr-hours"
                value={hours}
                onChange={(e) => setHours(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md bg-white"
              >
                <option value={2}>2 Hours ($100 minimum)</option>
                <option value={3}>3 Hours ($150 maximum)</option>
              </select>
              <p className="mt-1 text-[11px] text-stone-500">Ends at {endTimeDisplay}</p>
            </div>
          </div>

          {/* Live Policy Validation Feedback */}
          {validation.errors.length > 0 ? (
            <div className="p-3.5 rounded bg-red-50 border border-red-200 text-xs text-red-900 space-y-1">
              <div className="font-semibold flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-red-700" />
                Date / Policy Conflict Detected:
              </div>
              <ul className="list-disc pl-5 space-y-0.5">
                {validation.errors.map((e) => (
                  <li key={e}>{e}</li>
                ))}
              </ul>
            </div>
          ) : (
            <div className="p-3 rounded bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
              <span>
                Selected date passes 2026 notice, holiday, and sample availability checks (subject
                to HOA approval).
              </span>
            </div>
          )}

          {validation.warnings.map((w) => (
            <div
              key={w}
              className="p-3 rounded bg-amber-50 border border-amber-200 text-xs text-amber-900"
            >
              {w}
            </div>
          ))}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="pr-adults" className="block text-xs font-semibold text-stone-700 mb-1">
                Number of Adults *
              </label>
              <input
                id="pr-adults"
                type="number"
                min={1}
                max={60}
                required
                value={adults}
                onChange={(e) => setAdults(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md"
              />
            </div>
            <div>
              <label htmlFor="pr-kids" className="block text-xs font-semibold text-stone-700 mb-1">
                Number of Children
              </label>
              <input
                id="pr-kids"
                type="number"
                min={0}
                max={60}
                value={children}
                onChange={(e) => setChildren(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="pr-name" className="block text-xs font-semibold text-stone-700 mb-1">
                Homeowner Renting the Pool *
              </label>
              <input
                id="pr-name"
                type="text"
                required
                value={homeownerName}
                onChange={(e) => setHomeownerName(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md"
              />
            </div>
            <div>
              <label htmlFor="pr-addr" className="block text-xs font-semibold text-stone-700 mb-1">
                Homeowner Street Address *
              </label>
              <input
                id="pr-addr"
                type="text"
                required
                value={propertyAddress}
                onChange={(e) => setPropertyAddress(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md"
              />
            </div>
            <div>
              <label htmlFor="pr-phone" className="block text-xs font-semibold text-stone-700 mb-1">
                Contact Phone Number *
              </label>
              <input
                id="pr-phone"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md"
              />
            </div>
            <div>
              <label htmlFor="pr-email" className="block text-xs font-semibold text-stone-700 mb-1">
                Email Address *
              </label>
              <input
                id="pr-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md"
              />
            </div>
          </div>

          <div>
            <label htmlFor="pr-desc" className="block text-xs font-semibold text-stone-700 mb-1">
              Describe Event or Type of Party *
            </label>
            <textarea
              id="pr-desc"
              rows={3}
              required
              value={eventDescription}
              onChange={(e) => setEventDescription(e.target.value)}
              placeholder="e.g., Family birthday swim gathering"
              className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md"
            />
          </div>

          <label className="flex items-start gap-2.5 text-sm text-stone-900 cursor-pointer">
            <input
              type="checkbox"
              checked={acknowledgedRules}
              onChange={(e) => setAcknowledgedRules(e.target.checked)}
              className="mt-1"
            />
            <span>
              I acknowledge that all applicable TRACC Pool Rules shall be followed (including no
              alcohol anywhere in the pool area), and that upon approval I will submit two separate
              checks per the HOA&apos;s instructions. *
            </span>
          </label>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              className="px-6 py-2.5 rounded-md bg-pine-800 hover:bg-pine-900 text-white text-sm font-semibold cursor-pointer"
            >
              Review Reservation Request →
            </button>
          </div>
        </form>

        {/* Right Sidebar: Live Fee Breakdown + Sample Booked Dates */}
        <div className="lg:col-span-4 space-y-5">
          <div className="bg-white rounded-md border border-stone-200 p-5 space-y-3">
            <h2 className="text-sm font-serif font-semibold text-stone-950 flex items-center gap-1.5">
              <DollarSign className="w-4 h-4 text-pine-800" />
              Estimated Payment Breakdown (2026)
            </h2>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between text-stone-700">
                <span>Rental Fee (2-hr minimum)</span>
                <span className="font-semibold">${validation.fee.baseFee}</span>
              </div>
              {validation.fee.additionalHourFee > 0 && (
                <div className="flex justify-between text-stone-700">
                  <span>1 Additional Hour (3rd hr)</span>
                  <span className="font-semibold">${validation.fee.additionalHourFee}</span>
                </div>
              )}
              <div className="flex justify-between font-semibold text-stone-950 pt-1 border-t border-stone-100">
                <span>Check #1 — Rental Fee</span>
                <span>${validation.fee.rentalFee}</span>
              </div>
              <div className="flex justify-between font-semibold text-pine-900 pt-1">
                <span>Check #2 — Refundable Deposit</span>
                <span>${validation.fee.refundableDeposit}</span>
              </div>
              <div className="flex justify-between font-bold text-sm text-stone-950 pt-2 border-t border-stone-200">
                <span>Total (2 Separate Checks)</span>
                <span>${validation.fee.totalChecksAmount}</span>
              </div>
            </div>
            <p className="text-[11px] text-stone-500 leading-relaxed pt-1">
              <strong>No online payment collected.</strong> Deposit is returned after Pool Committee
              post-event inspection confirms the pool area is in original condition.
            </p>
          </div>

          <div className="bg-white rounded-md border border-stone-200 p-5 space-y-3">
            <h2 className="text-sm font-serif font-semibold text-stone-950 flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-pine-800" />
              Sample Booked Dates (Demo)
            </h2>
            <p className="text-[11px] text-stone-500">
              Try selecting one of these dates (or an adjacent day / same weekend / Memorial Day
              2027-05-30) to see live 2026 rule validation:
            </p>
            <ul className="space-y-1.5 text-xs">
              {bookedDates.map((b) => (
                <li
                  key={b.date}
                  className="p-2 rounded bg-stone-50 border border-stone-200 flex items-center justify-between gap-2"
                >
                  <span className="font-mono font-semibold text-stone-800">{b.date}</span>
                  <span className="text-stone-500 text-[11px]">
                    {b.startTime} – {b.endTime}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </RequestShell>
  );
}
