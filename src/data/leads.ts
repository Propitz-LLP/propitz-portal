/* ------------------------------------------------------------------ */
/*  Lead form vocabulary.                                              */
/*                                                                     */
/*  Shared by the forms (client) and the server action, so an option   */
/*  shown to a visitor is always one the server accepts.               */
/* ------------------------------------------------------------------ */

export type LeadSource = "request" | "seller" | "checklist" | "newsletter";

/**
 * `reference` is the case reference (PRZ-YYMM-NNNN), for requests and
 * seller callbacks. `respondBy` is the first-response promise for a
 * request ("by Tuesday 17 December"), from data/responseTimes.ts.
 */
export type LeadState = { ok?: boolean; error?: string; reference?: string; respondBy?: string };

/**
 * Requirement categories on the Start a Request form. The key lets any
 * page open the form pre-selected, e.g. /contact-us?need=verify#request.
 */
export const REQUIREMENTS = [
  { key: "buy", label: "Buying a property" },
  { key: "sell", label: "Selling a property" },
  { key: "verify", label: "Verifying a property" },
  { key: "register", label: "Registering a property" },
  { key: "documents", label: "Documents verification and opinions" },
  { key: "sro", label: "Sub-Registrar Office process" },
  { key: "advisory", label: "Property advisory services" },
  { key: "professional", label: "Engaging a professional" },
  { key: "structuring", label: "Compliance support" },
  { key: "negotiation", label: "Help for negotiation" },
  { key: "other", label: "Something else" },
] as const;

export type RequirementKey = (typeof REQUIREMENTS)[number]["key"];

export const CHANNELS = ["WhatsApp", "Call", "Email"] as const;

/** The requirement each service page opens the form with. */
export const SERVICE_NEED: Record<string, RequirementKey> = {
  "property-registration-assistance": "register",
  "document-checklist-guidance": "documents",
  "property-verification-coordination": "verify",
  "sro-process-assistance": "sro",
  "property-advisory-support": "advisory",
  "professional-network-access": "professional",
  "transactional-structuring-support": "structuring",
  "negotiation-deal-support": "negotiation",
};

/**
 * Link to the Start a Request form, optionally pre-selected. `from` is the
 * page the visitor clicked on ("/services/sro-process-assistance"); the form
 * saves it as the lead's page, so the team sees where the enquiry began.
 */
export function requestHref(need?: RequirementKey, from?: string) {
  const query = new URLSearchParams();
  if (need) query.set("need", need);
  const page = cleanFrom(from);
  if (page) query.set("from", page);
  const q = query.toString();
  return `/contact-us${q ? `?${q}` : ""}#request`;
}

/** Start a Request from a service or resource page, keeping both. */
export function requestHrefFor(pathname: string) {
  const [, area, slug] = pathname.split("/");
  if (area === "services" && slug) return requestHref(SERVICE_NEED[slug], pathname);
  if (area === "services" || area === "resources") return requestHref(undefined, pathname);
  return requestHref();
}

/**
 * A page path as stored on a lead: no leading slash, only the characters our
 * own paths use. It arrives in a URL, so anything else is dropped.
 */
export function cleanFrom(from: unknown): string | undefined {
  if (typeof from !== "string") return undefined;
  const page = from.replace(/^\/+/, "");
  return /^(services|resources)(\/[a-z0-9-]{1,100})?$/.test(page) ? page : undefined;
}
