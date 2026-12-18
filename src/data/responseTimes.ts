/* ------------------------------------------------------------------ */
/*  First-response promise (Requirements v2.0, FR-QT-03).              */
/*                                                                     */
/*  "The confirmation states what happens next and by when, using the  */
/*  first-response target for that service category." The targets are */
/*  business data: change the numbers here, nothing else. For now      */
/*  every category is one business day, matching the service pages;    */
/*  the customer is told the day ("by Tuesday 22 December").           */
/*                                                                     */
/*  No imports, so it runs under node:test as well as in the app.      */
/* ------------------------------------------------------------------ */

/** Working days, by JavaScript day number (0 = Sunday). Monday to Saturday. */
export const WORKING_DAYS = [1, 2, 3, 4, 5, 6];

/** Days the office is closed though it would normally work, as YYYY-MM-DD (IST). */
export const HOLIDAYS: string[] = [];

/** Working days to first contact: usually `min`, at the latest `max`. */
export type ResponseTarget = { min: number; max: number };

/** Any requirement not listed below. */
export const DEFAULT_FIRST_RESPONSE: ResponseTarget = { min: 1, max: 1 };

/**
 * Targets by the requirement label the request was saved with. Labels
 * match REQUIREMENTS in data/leads.ts and STRESSED_REQUIREMENT in
 * data/stressedAssets.ts. Change one to give that service its own target.
 */
export const FIRST_RESPONSE: Record<string, ResponseTarget> = {
  "Buying a property": DEFAULT_FIRST_RESPONSE,
  "Selling a property": DEFAULT_FIRST_RESPONSE,
  "Verifying a property": DEFAULT_FIRST_RESPONSE,
  "Registering a property": DEFAULT_FIRST_RESPONSE,
  "Documents (Patta, EC, checklist)": DEFAULT_FIRST_RESPONSE,
  "Sub-Registrar Office process": DEFAULT_FIRST_RESPONSE,
  "Deciding what to do with a property": DEFAULT_FIRST_RESPONSE,
  "Finding a property professional": DEFAULT_FIRST_RESPONSE,
  "Structuring a transaction": DEFAULT_FIRST_RESPONSE,
  "Preparing for a negotiation": DEFAULT_FIRST_RESPONSE,
  "Something else": DEFAULT_FIRST_RESPONSE,
  "Stressed asset resolution": DEFAULT_FIRST_RESPONSE,
};

/** The target for a requirement, kept sane whatever is typed above. */
export function responseTarget(requirement: string | null | undefined): ResponseTarget {
  const t = FIRST_RESPONSE[requirement ?? ""] ?? DEFAULT_FIRST_RESPONSE;
  const min = Math.max(1, Math.round(t.min));
  return { min, max: Math.max(min, Math.round(t.max)) };
}

const IST_OFFSET_MS = 330 * 60 * 1000;

/** The calendar day in India for an instant, as a UTC-midnight Date. */
function istDay(at: Date): Date {
  const shifted = new Date(at.getTime() + IST_OFFSET_MS);
  return new Date(Date.UTC(shifted.getUTCFullYear(), shifted.getUTCMonth(), shifted.getUTCDate()));
}

const isWorkingDay = (day: Date) =>
  WORKING_DAYS.includes(day.getUTCDay()) && !HOLIDAYS.includes(day.toISOString().slice(0, 10));

/**
 * The latest day by which first contact is promised: the `max`th working
 * day after the day the request arrived (Indian time). One business day
 * from a Saturday or a Sunday is the Monday after.
 */
export function firstResponseDay(requirement: string | null | undefined, receivedAt: Date): Date {
  const day = istDay(receivedAt);
  for (let left = responseTarget(requirement).max; left > 0; ) {
    day.setUTCDate(day.getUTCDate() + 1);
    if (isWorkingDay(day)) left--;
  }
  return day;
}

/** "Tuesday 17 December", for the promise wherever it is shown. */
export function formatResponseDay(day: Date): string {
  // Spelled out rather than toLocaleDateString, whose punctuation varies
  // between the server's and the browser's ICU data.
  const weekday = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][day.getUTCDay()];
  const month = ["January", "February", "March", "April", "May", "June", "July", "August",
    "September", "October", "November", "December"][day.getUTCMonth()];
  return `${weekday} ${day.getUTCDate()} ${month}`;
}

/** "within one business day", "within 2 business days" or "within 3 to 5 business days". */
export function responseWindow(requirement: string | null | undefined): string {
  const { min, max } = responseTarget(requirement);
  if (min !== max) return `within ${min} to ${max} business days`;
  return max === 1 ? "within one business day" : `within ${max} business days`;
}

/**
 * The whole promise: "within one business day, by Tuesday 15 December",
 * or for a range "within 3 to 5 business days, by Saturday 19 December
 * at the latest".
 */
export function firstResponseBy(requirement: string | null | undefined, receivedAt: Date): string {
  const { min, max } = responseTarget(requirement);
  const by = formatResponseDay(firstResponseDay(requirement, receivedAt));
  return `${responseWindow(requirement)}, by ${by}${min === max ? "" : " at the latest"}`;
}

/**
 * The promise for a request still waiting for first contact, or null once
 * the latest day has passed — a "we will contact you by" in the past
 * helps nobody.
 */
export function pendingFirstResponse(
  requirement: string | null | undefined,
  receivedAt: Date,
  now: Date
): string | null {
  const day = firstResponseDay(requirement, receivedAt);
  return day.getTime() >= istDay(now).getTime() ? firstResponseBy(requirement, receivedAt) : null;
}
