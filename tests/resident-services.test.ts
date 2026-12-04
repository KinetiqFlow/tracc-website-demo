import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  calculatePoolReservationFees,
  getRestrictedHoliday,
  validatePoolReservation,
  SAMPLE_POOL_BOOKINGS,
} from "../src/lib/pool-reservation.ts";
import {
  emailService,
  getDestinationEmail,
  sanitizeDetailsForEmail,
} from "../src/lib/email-service.ts";
import { buildRequestSummaryPdfBytes } from "../src/lib/pdf-generator.ts";

describe("February 2026 Pool Reservation Policy Engine", () => {
  it("calculates $100 rental + $200 separate refundable deposit for 2 hours", () => {
    const fee = calculatePoolReservationFees(2);
    assert.equal(fee.rentalFee, 100);
    assert.equal(fee.additionalHourFee, 0);
    assert.equal(fee.refundableDeposit, 200);
    assert.equal(fee.totalChecksAmount, 300);
  });

  it("calculates $150 max rental + $200 separate refundable deposit for 3 hours", () => {
    const fee = calculatePoolReservationFees(3);
    assert.equal(fee.rentalFee, 150);
    assert.equal(fee.additionalHourFee, 50);
    assert.equal(fee.refundableDeposit, 200);
    assert.equal(fee.totalChecksAmount, 350);
  });

  it("rejects reservations with fewer than 14 days advance notice", () => {
    const res = validatePoolReservation({
      dateIso: "2026-12-12",
      hours: 2,
      todayIso: "2026-12-04",
      existingReservations: [],
    });
    assert.equal(res.valid, false);
    assert.ok(res.errors.some((e) => e.includes("14 days")));
  });

  it("blocks restricted holiday weekends (Memorial Day, Mother's Day, July 4th, Labor Day)", () => {
    assert.ok(getRestrictedHoliday("2027-05-30")?.includes("Memorial Day"));
    assert.ok(getRestrictedHoliday("2027-05-09")?.includes("Mother's Day"));
    assert.ok(getRestrictedHoliday("2027-07-04")?.includes("July 4th"));
    assert.ok(getRestrictedHoliday("2027-09-05")?.includes("Labor Day"));
  });

  it("enforces no consecutive days, max 1 per Fri-Sun weekend, and max 2 per week", () => {
    // 2027-05-15 is booked in SAMPLE_POOL_BOOKINGS (Saturday) -> Sunday 2027-05-16 fails both consecutive & weekend
    const consecutive = validatePoolReservation({
      dateIso: "2027-05-16",
      hours: 2,
      todayIso: "2026-12-04",
      existingReservations: SAMPLE_POOL_BOOKINGS,
    });
    assert.equal(consecutive.valid, false);
    assert.ok(consecutive.errors.some((e) => e.includes("consecutive")));
    assert.ok(consecutive.errors.some((e) => e.includes("Friday–Sunday weekend")));

    // Week of 2027-06-02 (Wed) & 2027-06-05 (Sat) already has 2 reservations -> 2027-05-31 (Mon) / 2027-06-03 fails max 2/week
    const maxWeek = validatePoolReservation({
      dateIso: "2027-05-31",
      hours: 2,
      todayIso: "2026-12-04",
      existingReservations: SAMPLE_POOL_BOOKINGS,
    });
    assert.equal(maxWeek.valid, false);
    assert.ok(maxWeek.errors.some((e) => e.includes("Maximum of 2 pool reservations per week")));
  });

  it("approves valid non-holiday, non-conflicting reservation date", () => {
    const ok = validatePoolReservation({
      dateIso: "2027-06-26",
      hours: 3,
      todayIso: "2026-12-04",
      existingReservations: SAMPLE_POOL_BOOKINGS,
    });
    assert.equal(ok.valid, true);
    assert.equal(ok.errors.length, 0);
    assert.equal(ok.fee.rentalFee, 150);
  });
});

describe("Email Notification Service & Routing", () => {
  it("routes general requests to reserveatcypresscreek@yahoo.com and ARC to configured inbox", () => {
    const routing = {
      generalDestination: "reserveatcypresscreek@yahoo.com",
      arcDestination: "TRACC_ARC@yahoo.com" as const,
    };
    assert.equal(getDestinationEmail("pool_reservation", routing), "reserveatcypresscreek@yahoo.com");
    assert.equal(getDestinationEmail("arc_modification", routing), "TRACC_ARC@yahoo.com");
    assert.equal(
      getDestinationEmail("arc_modification", {
        ...routing,
        arcDestination: "reserveatcypresscreek@yahoo.com",
      }),
      "reserveatcypresscreek@yahoo.com"
    );
  });

  it("redacts restricted gate codes and never spoofs homeowner as From address", () => {
    const sanitized = sanitizeDetailsForEmail({ personalGateCode: "123456", note: "demo" });
    assert.ok(sanitized.personalGateCode.includes("RESTRICTED"));
    assert.equal(sanitized.note, "demo");

    const { boardEmail, homeownerEmail } = emailService.buildRequestEmails({
      referenceNumber: "TRACC-2026-9999",
      type: "gate_access",
      typeLabel: "Gate Access Change",
      homeownerName: "Test Resident (Demo)",
      propertyAddress: "14202 Cypress Reserve Dr",
      email: "resident.demo@example.com",
      phone: "(281) 555-0100",
      submittedAt: "2026-12-04T15:00:00Z",
      details: { personalGateCode: "987654" },
      attachments: [],
      routing: {
        generalDestination: "reserveatcypresscreek@yahoo.com",
        arcDestination: "TRACC_ARC@yahoo.com",
      },
    });

    assert.ok(!boardEmail.from.includes("resident.demo@example.com"));
    assert.ok(boardEmail.replyTo?.includes("resident.demo@example.com"));
    assert.ok(!boardEmail.body.includes("987654"));
    assert.ok(homeownerEmail.subject.includes("TRACC-2026-9999"));
  });
});

describe("Completed PDF Summary Generator", () => {
  it("generates a valid PDF 1.4 byte stream with reference number", () => {
    const bytes = buildRequestSummaryPdfBytes({
      referenceNumber: "TRACC-2026-7777",
      title: "Pool Reservation Request",
      submittedAt: "2026-12-04T15:00:00Z",
      homeownerName: "Demo Resident",
      propertyAddress: "14202 Cypress Reserve Dr",
      email: "demo@example.com",
      phone: "(281) 555-0100",
      routedTo: "reserveatcypresscreek@yahoo.com",
      details: { "Estimated Rental Fee": "$150" },
      attachments: [],
    });
    const text = new TextDecoder().decode(bytes);
    assert.ok(text.startsWith("%PDF-1.4"));
    assert.ok(text.includes("TRACC-2026-7777"));
    assert.ok(text.includes("%%EOF"));
  });
});
