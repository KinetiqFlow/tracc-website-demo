// Authoritative Pool Reservation Calculation & Validation Engine
// Source of truth: Reserve-at-Cypress-Creek-Pool-Reservation-Request-Form_2026.pdf (Updated Feb 2026)

export interface PoolFeeBreakdown {
  hours: number;
  baseFee: number; // $100 minimum covering up to 2 hours
  additionalHourFee: number; // $50 for 3rd hour
  rentalFee: number; // $100 or $150 max
  refundableDeposit: number; // $200 separate check
  totalChecksAmount: number; // rentalFee + refundableDeposit (2 separate checks)
}

export interface PoolAvailabilityItem {
  date: string; // YYYY-MM-DD
  startTime: string;
  endTime: string;
  label: string;
}

export interface PoolValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
  fee: PoolFeeBreakdown;
  restrictedHolidayName?: string;
}

/**
 * Authoritative February 2026 Fee Schedule:
 * - Minimum $100 rental fee covering 2 hours (1 or 2 hours billed at $100 minimum)
 * - $50 for one additional hour (3 hours max = $150)
 * - Separate $200 refundable deposit check
 */
export function calculatePoolReservationFees(hours: number): PoolFeeBreakdown {
  const clampedHours = Math.max(1, Math.min(3, Math.ceil(hours)));
  const baseFee = 100;
  const additionalHourFee = clampedHours > 2 ? 50 : 0;
  const rentalFee = baseFee + additionalHourFee; // max $150
  const refundableDeposit = 200;
  return {
    hours: clampedHours,
    baseFee,
    additionalHourFee,
    rentalFee,
    refundableDeposit,
    totalChecksAmount: rentalFee + refundableDeposit,
  };
}

/**
 * Computes Easter Sunday for a given year (Anonymous Gregorian algorithm).
 */
function getEasterSunday(year: number): Date {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31) - 1; // 0-indexed
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month, day);
}

function getNthWeekdayOfMonth(year: number, monthIndex: number, weekday: number, nth: number): Date {
  const first = new Date(year, monthIndex, 1);
  const offset = (weekday - first.getDay() + 7) % 7;
  return new Date(year, monthIndex, 1 + offset + (nth - 1) * 7);
}

function getLastWeekdayOfMonth(year: number, monthIndex: number, weekday: number): Date {
  const last = new Date(year, monthIndex + 1, 0);
  const offset = (last.getDay() - weekday + 7) % 7;
  return new Date(year, monthIndex, last.getDate() - offset);
}

function toIsoDate(dt: Date): string {
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(
    dt.getDate()
  ).padStart(2, "0")}`;
}

function addDays(dt: Date, days: number): Date {
  const copy = new Date(dt.getFullYear(), dt.getMonth(), dt.getDate());
  copy.setDate(copy.getDate() + days);
  return copy;
}

/**
 * Returns the Friday–Sunday weekend dates nearest a holiday date.
 * - If holiday is Sunday (Easter, Mother's Day, Father's Day): Fri, Sat, Sun of that weekend.
 * - If holiday is Monday (Memorial Day, Labor Day): preceding Fri, Sat, Sun (+ Monday itself).
 * - If holiday is Friday (Good Friday): Fri, Sat, Sun.
 * - For July 4th: July 4th itself plus the nearest Fri–Sun weekend.
 */
function getRestrictedDatesForYear(year: number): Map<string, string> {
  const map = new Map<string, string>();
  const markRange = (start: Date, end: Date, label: string) => {
    let cur = new Date(start.getFullYear(), start.getMonth(), start.getDate());
    while (cur <= end) {
      map.set(toIsoDate(cur), label);
      cur = addDays(cur, 1);
    }
  };

  // Good Friday & Easter Weekend (Fri–Sun)
  const easter = getEasterSunday(year);
  markRange(addDays(easter, -2), easter, "Good Friday / Easter Weekend");

  // Mother's Day (2nd Sunday of May: Fri–Sun)
  const mothersDay = getNthWeekdayOfMonth(year, 4, 0, 2);
  markRange(addDays(mothersDay, -2), mothersDay, "Mother's Day Weekend");

  // Memorial Day (Last Monday of May: Fri–Mon)
  const memorialDay = getLastWeekdayOfMonth(year, 4, 1);
  markRange(addDays(memorialDay, -3), memorialDay, "Memorial Day Weekend");

  // Father's Day (3rd Sunday of June: Fri–Sun)
  const fathersDay = getNthWeekdayOfMonth(year, 5, 0, 3);
  markRange(addDays(fathersDay, -2), fathersDay, "Father's Day Weekend");

  // July 4th (July 4th itself + nearest Fri–Sun weekend)
  const july4 = new Date(year, 6, 4);
  const dow = july4.getDay(); // 0=Sun..6=Sat
  map.set(toIsoDate(july4), "July 4th Holiday Weekend");
  if (dow === 0) {
    markRange(addDays(july4, -2), july4, "July 4th Holiday Weekend");
  } else if (dow === 6) {
    markRange(addDays(july4, -1), addDays(july4, 1), "July 4th Holiday Weekend");
  } else if (dow === 5) {
    markRange(july4, addDays(july4, 2), "July 4th Holiday Weekend");
  } else if (dow <= 2) {
    // Mon/Tue -> preceding Fri–Sun
    const fri = addDays(july4, -(dow + 2));
    markRange(fri, addDays(fri, 2), "July 4th Holiday Weekend");
  } else {
    // Wed/Thu -> following Fri–Sun
    const fri = addDays(july4, 5 - dow);
    markRange(fri, addDays(fri, 2), "July 4th Holiday Weekend");
  }

  // Labor Day (1st Monday of September: Fri–Mon)
  const laborDay = getNthWeekdayOfMonth(year, 8, 1, 1);
  markRange(addDays(laborDay, -3), laborDay, "Labor Day Weekend");

  return map;
}

export function getRestrictedHoliday(dateIso: string): string | undefined {
  const [y] = dateIso.split("-").map(Number);
  if (!y || Number.isNaN(y)) return undefined;
  return getRestrictedDatesForYear(y).get(dateIso);
}

function parseIsoLocal(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

function getWeekStartIso(dt: Date): string {
  // Sunday-based week key
  const copy = new Date(dt.getFullYear(), dt.getMonth(), dt.getDate());
  copy.setDate(copy.getDate() - copy.getDay());
  return toIsoDate(copy);
}

function getWeekendKey(dt: Date): string | null {
  // Weekend defined as Friday (5), Saturday (6), Sunday (0)
  const dow = dt.getDay();
  if (dow === 5) return toIsoDate(dt);
  if (dow === 6) return toIsoDate(addDays(dt, -1));
  if (dow === 0) return toIsoDate(addDays(dt, -2));
  return null;
}

export function validatePoolReservation(params: {
  dateIso: string;
  hours: number;
  todayIso: string;
  existingReservations: PoolAvailabilityItem[];
}): PoolValidationResult {
  const { dateIso, hours, todayIso, existingReservations } = params;
  const errors: string[] = [];
  const warnings: string[] = [];
  const fee = calculatePoolReservationFees(hours);

  if (!dateIso) {
    errors.push("Please select a requested reservation date.");
    return { valid: false, errors, warnings, fee };
  }

  if (hours <= 0 || hours > 3) {
    errors.push("Pool reservations are limited to a maximum of 3 hours.");
  }

  const reqDate = parseIsoLocal(dateIso);
  const todayDate = parseIsoLocal(todayIso);
  const diffDays = Math.floor((reqDate.getTime() - todayDate.getTime()) / (1000 * 60 * 60 * 24));

  // 1. Minimum 2 weeks (14 days) advance notice
  if (diffDays < 14) {
    errors.push(
      `Minimum 2 weeks' (14 days) advance notice is required to post notice for other residents (selected date is ${diffDays} day(s) away).`
    );
  }

  // Pool season note (May–October)
  const month = reqDate.getMonth() + 1; // 1–12
  if (month < 5 || month > 10) {
    warnings.push(
      "Note: The TRACC pool is normally open May through October. Requests outside the swim season require special Pool Committee review."
    );
  }

  // 2. Restricted holiday weekends
  const restrictedHolidayName = getRestrictedHoliday(dateIso);
  if (restrictedHolidayName) {
    errors.push(
      `Pool reservations are not permitted during ${restrictedHolidayName} (February 2026 Pool Reservation Policy).`
    );
  }

  // 3. Existing reservation conflict checks (same day, consecutive days, max 2/week, max 1/weekend)
  const reqWeek = getWeekStartIso(reqDate);
  const reqWeekend = getWeekendKey(reqDate);
  let sameWeekCount = 0;

  for (const existing of existingReservations) {
    const exDate = parseIsoLocal(existing.date);
    const dayGap = Math.abs(
      Math.round((reqDate.getTime() - exDate.getTime()) / (1000 * 60 * 60 * 24))
    );

    if (dayGap === 0) {
      errors.push(
        `A sample pool reservation is already scheduled on ${existing.date} (${existing.startTime}–${existing.endTime}).`
      );
    } else if (dayGap === 1) {
      errors.push(
        `Reservations are not permitted on consecutive days (a reservation already exists on ${existing.date}).`
      );
    }

    if (getWeekStartIso(exDate) === reqWeek) {
      sameWeekCount++;
    }

    if (reqWeekend && getWeekendKey(exDate) === reqWeekend) {
      errors.push(
        `Only one reservation is allowed per Friday–Sunday weekend (a reservation already exists on ${existing.date}).`
      );
    }
  }

  if (sameWeekCount >= 2) {
    errors.push(
      "Maximum of 2 pool reservations per week has already been reached for the selected week."
    );
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
    fee,
    restrictedHolidayName,
  };
}

// Fictional sample reservations for May–July 2027 so Board reviewers can test availability & constraints
export const SAMPLE_POOL_BOOKINGS: PoolAvailabilityItem[] = [
  {
    date: "2027-05-15",
    startTime: "11:00 AM",
    endTime: "2:00 PM",
    label: "Sample Reserved Block (Demo)",
  },
  {
    date: "2027-06-02",
    startTime: "1:00 PM",
    endTime: "3:00 PM",
    label: "Sample Reserved Block (Demo)",
  },
  {
    date: "2027-06-05",
    startTime: "2:00 PM",
    endTime: "5:00 PM",
    label: "Sample Reserved Block (Demo)",
  },
  {
    date: "2027-06-12",
    startTime: "10:00 AM",
    endTime: "12:00 PM",
    label: "Sample Reserved Block (Demo)",
  },
];
