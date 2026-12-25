import { createHmac, timingSafeEqual } from "node:crypto";

/* ------------------------------------------------------------------ */
/*  Replies by email: the pure parts.                                  */
/*                                                                     */
/*  Reading who an email is for, whether it is genuine, and which part */
/*  of it the customer actually wrote. No app imports and no           */
/*  environment, so it runs under node:test (npm run test:data).       */
/*  The route that uses it is app/api/email/inbound.                   */
/* ------------------------------------------------------------------ */

/** What one timeline entry holds (enquiry_events.body). */
export const MAX_BODY = 4000;

/**
 * Printed at the top of emails that can be answered. Mail programs quote
 * the original in dozens of ways and languages; this line is the same in
 * all of them, so everything from it down is known to be ours.
 */
export const REPLY_MARKER = "Please type your reply above this line";

/* ------------------------- the private address --------------------- */

/** 80 bits: far past guessing, and short enough for an address. */
const codeFor = (reference: string, secret: string) =>
  createHmac("sha256", secret).update(`email-reply:${reference.toUpperCase()}`).digest("hex").slice(0, 20);

/** "prz-2612-0004.3f9c…@reply.propitz.com": where answers about one request go. */
export function replyAddress(reference: string, domain: string, secret: string): string {
  return `${reference.toLowerCase()}.${codeFor(reference, secret)}@${domain}`;
}

const sameText = (a: string, b: string) => {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};

/**
 * The request an email was addressed to, or null when no recipient
 * carries a valid code. The domain is not checked: the code is the proof.
 */
export function referenceFromRecipients(recipients: string[], secret: string): string | null {
  for (const r of recipients) {
    const m = /(prz-\d{4}-\d{4,})\.([0-9a-f]{20})@/i.exec(r);
    if (m && sameText(codeFor(m[1], secret), m[2].toLowerCase())) return m[1].toUpperCase();
  }
  return null;
}

/* ----------------------- is it really from Resend ------------------ */

/** Older than this and a signed delivery is treated as a replay. */
const TOLERANCE_S = 5 * 60;

/** Resend signs webhooks the Svix way: HMAC-SHA256 over "id.timestamp.body". */
export function verifyWebhook(
  body: string,
  head: { id: string | null; timestamp: string | null; signature: string | null },
  secret: string,
  now: Date
): boolean {
  if (!head.id || !head.timestamp || !head.signature || !secret) return false;
  const at = Number(head.timestamp);
  if (!Number.isFinite(at) || Math.abs(now.getTime() / 1000 - at) > TOLERANCE_S) return false;

  const key = Buffer.from(secret.replace(/^whsec_/, ""), "base64");
  if (key.length === 0) return false;
  const expected = createHmac("sha256", key).update(`${head.id}.${head.timestamp}.${body}`).digest("base64");
  return head.signature.split(" ").some((s) => s.startsWith("v1,") && sameText(s.slice(3), expected));
}

/* ----------------------- who sent it, and how ---------------------- */

/** "Asha <Asha@Example.com>" → "asha@example.com". */
export function bareAddress(from: string): string {
  const m = /<([^<>]+)>\s*$/.exec(from);
  return (m ? m[1] : from).trim().toLowerCase();
}

/**
 * Whether the From address can be believed. Anyone can type any From, so
 * the sending domain must vouch for it: DMARC passed, or a DKIM signature
 * matching the From domain. SPF alone does not cover the visible From.
 */
export function isAuthenticated(auth: { dkim?: string | null; dmarc?: string | null } | null | undefined): boolean {
  if (!auth || auth.dmarc === "fail") return false;
  return auth.dmarc === "pass" || auth.dkim === "pass";
}

/** Out-of-office replies, bounces and list mail: not something a customer said. */
export function isAutomatic(headers: Record<string, unknown> | null | undefined, from: string): boolean {
  const h = new Map(Object.entries(headers ?? {}).map(([k, v]) => [k.toLowerCase(), String(v).toLowerCase()]));
  const auto = h.get("auto-submitted");
  if (auto && !auto.startsWith("no")) return true;
  if (h.has("x-autoreply") || h.has("x-autorespond") || h.has("list-id")) return true;
  if (/bulk|junk|auto_reply|list/.test(h.get("precedence") ?? "")) return true;
  if (h.get("return-path")?.trim() === "<>") return true;
  return /^(mailer-daemon|postmaster|no-?reply)@/.test(bareAddress(from));
}

/* ------------------------- what they wrote ------------------------- */

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

/** For the few emails with no plain-text part. */
export function htmlToText(html: string): string {
  let kept = html
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<(style|script|head|title)\b[\s\S]*?<\/\1\s*>/gi, "")
    .replace(/\s+/g, " ");
  // Quoted history, innermost first, so anything written between or below survives.
  for (let before = ""; before !== kept; ) {
    before = kept;
    kept = kept.replace(/<blockquote\b[^>]*>(?:(?!<blockquote\b)[\s\S])*?<\/blockquote\s*>/gi, "\n");
  }
  return kept
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|h[1-6]|tr|li|blockquote)\s*>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (whole, e: string) => {
      if (e[0] !== "#") return ENTITIES[e.toLowerCase()] ?? whole;
      const code = /^#x/i.test(e) ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : "";
    })
    .replace(/[ \t]*\n[ \t]*/g, "\n");
}

/** Where the quoted original begins, in the forms mail programs use. */
const QUOTE_STARTS = [
  // Gmail, Apple Mail. The line may wrap, so allow it to span three, but
  // not across a blank line or a second "On": "On Monday I can come" is
  // the customer talking.
  /^[ \t]*On\b[^\n]{0,300}(?:\n(?![ \t]*(?:\n|On\b))[^\n]{0,300}){0,2}?\bwrote:[ \t]*$/m,
  /^[ \t]*-{2,}\s*(?:Original Message|Forwarded message)\s*-{2,}[ \t]*$/im,
  // Outlook: a rule, or straight into the header block.
  /^[ \t]*_{10,}[ \t]*\n+[ \t]*\*?From:/m,
  /^[ \t]*\*?From:\*?[^\n]+\n(?:[^\n]*\n)?[ \t]*\*?(?:Sent|Date):/m,
];

const tidy = (s: string) => s.replace(/[ \t]+$/gm, "").replace(/\n{3,}/g, "\n\n").trim();
const withoutQuoted = (s: string) => s.replace(/^[ \t]*>.*$/gm, "");

/** The customer's own words: no quoted original, no signature. "" when there are none. */
export function newText(raw: string): string {
  const text = raw
    .replace(/\r\n?/g, "\n")
    // Postgres text cannot hold a NUL; the rest are invisible padding.
    .replace(/[\u0000\u200b\ufeff]/g, "")
    .replace(/\u00a0/g, " ");

  let cut = text.length;
  for (const re of QUOTE_STARTS) {
    const m = re.exec(text);
    if (m) cut = Math.min(cut, m.index);
  }
  const marker = text.indexOf(REPLY_MARKER);
  let above = text.slice(0, marker === -1 ? cut : Math.min(cut, marker));
  if (marker !== -1 && marker < cut) {
    // "Am 22.12.2026 schrieb PropITZ <…>:" — the same line in another language.
    above = withoutQuoted(above).replace(/\n[^\n]*@[^\n]*:\s*$/, "");
  }

  const mine = tidy(
    withoutQuoted(above)
      .replace(/^-- ?\n[\s\S]*$/m, "")
      .replace(/\n[ \t]*(?:Sent from my [^\n]{1,60}|Sent from Outlook[^\n]{0,60}|Get Outlook for [^\n]{1,60})\s*$/i, "")
      .replace(/^[ \t]*Sent from my [^\n]{1,60}\s*$/i, "")
  );
  if (mine) return mine;

  // Nothing above the quote: they wrote underneath it. Only safe when the
  // original is marked line by line, otherwise our own words would be
  // saved as theirs.
  if (cut < text.length && /^[ \t]*>/m.test(text.slice(cut))) {
    let below = text.slice(cut);
    for (const re of QUOTE_STARTS) below = below.replace(re, "");
    if (!below.replace(/^[ \t]*>.*$/gm, "").includes(REPLY_MARKER))
      return tidy(withoutQuoted(below).replace(/^-- ?\n[\s\S]*$/m, ""));
  }
  return "";
}

/* -------------------------- attachments ---------------------------- */

export type InboundAttachment = {
  filename?: string | null;
  content_type?: string | null;
  content_disposition?: string | null;
  size?: number | null;
};

/** Real files, leaving out the small inline logos of email signatures. */
export function realAttachments<T extends InboundAttachment>(list: T[] | null | undefined): T[] {
  return (list ?? []).filter(
    (a) =>
      !(
        a.content_disposition?.startsWith("inline") &&
        a.content_type?.startsWith("image/") &&
        typeof a.size === "number" &&
        a.size < 20 * 1024
      )
  );
}

/** The timeline entry: their words, plus a line for files and shortening. "" when there is nothing. */
export function timelineBody(text: string, files: InboundAttachment[]): string {
  const names = files.map((f) => (f.filename || "unnamed file").replace(/\s+/g, " ").slice(0, 80));
  const shown = names.slice(0, 5).join(", ") + (names.length > 5 ? ` and ${names.length - 5} more` : "");
  const note = names.length ? `[Sent with the email, not saved here: ${shown}]` : "";
  const room = MAX_BODY - (note ? note.length + 2 : 0);

  let body = text;
  if (body.length > room) {
    const more = "\n\n[Message shortened]";
    // Do not leave half an emoji at the cut.
    body = body.slice(0, room - more.length).replace(/[\ud800-\udbff]$/, "") + more;
  }
  return [body, note].filter(Boolean).join("\n\n");
}
