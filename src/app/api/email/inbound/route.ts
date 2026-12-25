import { NextResponse } from "next/server";
import { createAdminClient, isAdminConfigured } from "@/lib/supabase/admin";
import { emailCustomerReplied, emailUnfiledReply, type EmailedFile } from "@/lib/caseEmails";
import {
  bareAddress,
  htmlToText,
  isAuthenticated,
  isAutomatic,
  newText,
  realAttachments,
  referenceFromRecipients,
  timelineBody,
  verifyWebhook,
  type InboundAttachment,
} from "@/lib/emailReply";

/* ------------------------------------------------------------------ */
/*  Replies by email (FR-MS-05/07). Setup: docs/email-replies.md.      */
/*                                                                     */
/*  A customer answers one of our emails; Resend receives it at the    */
/*  request's private address and calls this. It is added to the       */
/*  timeline only when all of these hold:                              */
/*    - Resend signed the call;                                        */
/*    - the address carries the code for that request;                 */
/*    - the sender's domain vouches for the From address;              */
/*    - that address is the customer's own (checked in the database).  */
/*  With a valid code but any other check failing, the team gets the   */
/*  email with the reason, so nothing is lost.                         */
/*                                                                     */
/*  Status codes matter: Resend retries anything that is not a 2xx, so */
/*  200 means "dealt with" and 500 means "try again".                  */
/* ------------------------------------------------------------------ */

export const dynamic = "force-dynamic";

const WEBHOOK_SECRET = process.env.RESEND_WEBHOOK_SECRET ?? "";
const REPLY_SECRET = process.env.EMAIL_REPLY_SECRET ?? "";
const API_KEY = process.env.RESEND_INBOUND_API_KEY || process.env.RESEND_API_KEY || "";

/** Far more than anyone types; keeps a hostile email from tying up the parser. */
const MAX_READ = 200_000;
/** Resend sends at most 40 MB after encoding, which adds a third. */
const MAX_FILES_BYTES = 25 * 1024 * 1024;

type ReceivedEmail = {
  from?: string;
  subject?: string | null;
  text?: string | null;
  html?: string | null;
  headers?: Record<string, unknown> | null;
  authentication?: { spf?: string; dkim?: string; dmarc?: string } | null;
  attachments?: InboundAttachment[] | null;
};

async function fromResend<T>(path: string): Promise<T> {
  const res = await fetch(`https://api.resend.com/emails/receiving/${path}`, {
    headers: { Authorization: `Bearer ${API_KEY}` },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Resend answered ${res.status}`);
  return (await res.json()) as T;
}

/** Links to the files, for passing on to the team. Never fails: the message matters more. */
async function filesFor(emailId: string): Promise<EmailedFile[]> {
  try {
    const list = await fromResend<{ data?: (InboundAttachment & { download_url?: string })[] }>(
      `${encodeURIComponent(emailId)}/attachments?limit=100`
    );
    const files: EmailedFile[] = [];
    let total = 0;
    for (const a of realAttachments(list.data)) {
      total += a.size ?? 0;
      if (!a.download_url || total > MAX_FILES_BYTES) break;
      files.push({ filename: a.filename || "attachment", path: a.download_url });
    }
    return files;
  } catch (e) {
    console.error("email reply: could not list attachments —", (e as Error).message);
    return [];
  }
}

const REASONS: Record<string, string> = {
  closed: "the request is closed.",
  wrong_sender: "it was not sent from the customer's email address on the request.",
  unverified: "the sender's email service did not confirm the address is genuine, so it could be someone else.",
  empty: "no new text or files could be found in it.",
  not_found: "the request no longer exists.",
};

const done = (result: string) => NextResponse.json({ result });
const retry = () => NextResponse.json({ error: "try again" }, { status: 500 });

export async function POST(request: Request) {
  if (!WEBHOOK_SECRET || REPLY_SECRET.length < 32 || !API_KEY || !isAdminConfigured) {
    console.error("email reply: not configured — see docs/email-replies.md");
    return NextResponse.json({ error: "not configured" }, { status: 503 });
  }

  const raw = await request.text();
  const genuine = verifyWebhook(
    raw,
    {
      id: request.headers.get("svix-id"),
      timestamp: request.headers.get("svix-timestamp"),
      signature: request.headers.get("svix-signature"),
    },
    WEBHOOK_SECRET,
    new Date()
  );
  if (!genuine) return NextResponse.json({ error: "bad signature" }, { status: 401 });

  const event = JSON.parse(raw) as {
    type?: string;
    data?: { email_id?: string; from?: string; to?: string[]; cc?: string[]; bcc?: string[]; received_for?: string[] };
  };
  const data = event.data;
  if (event.type !== "email.received" || !data?.email_id) return done("ignored");

  const recipients = [data.to, data.cc, data.bcc, data.received_for].flatMap((list) => list ?? []);
  const reference = referenceFromRecipients(recipients, REPLY_SECRET);
  // Junk sent to a guessed address, mostly. Nothing ties it to a request.
  if (!reference) return done("no request");

  try {
    const email = await fromResend<ReceivedEmail>(encodeURIComponent(data.email_id));
    const from = bareAddress(email.from || data.from || "");
    if (!from.includes("@") || isAutomatic(email.headers, from)) return done("automatic");

    const full = email.text?.trim() ? email.text : htmlToText((email.html ?? "").slice(0, MAX_READ));
    const text = newText(full.slice(0, MAX_READ));
    const attached = realAttachments(email.attachments);
    const body = timelineBody(text, attached);
    const trusted = isAuthenticated(email.authentication);

    let result = !trusted ? "unverified" : !body ? "empty" : "";
    let lead: { status?: string; name?: string | null; owner_email?: string | null } = {};
    if (!result) {
      const { data: saved, error } = await createAdminClient().rpc("case_email_reply", {
        p_reference: reference,
        p_from: from,
        p_body: body,
        p_email_id: data.email_id,
      });
      if (error) throw new Error(`${error.code} ${error.message}`);
      lead = saved ?? {};
      result = String(saved?.result ?? "");
    }
    if (result === "duplicate") return done(result);

    // Files from a sender nobody vouches for are left in Resend.
    const files = trusted && attached.length ? await filesFor(data.email_id) : [];

    if (result === "saved") {
      // On the timeline already, so a failed notification must not cause a retry.
      const told = await emailCustomerReplied({
        reference,
        name: lead.name ?? null,
        ownerEmail: lead.owner_email ?? null,
        status: lead.status ?? "",
        body: text || body,
        customerEmail: from,
        byEmail: { fileCount: attached.length, files },
      });
      if (!told) console.error("email reply: saved on", reference, "but the team was not emailed");
      return done(result);
    }

    // Not on the timeline: this email is the only copy the team gets.
    const passedOn = await emailUnfiledReply({
      reference,
      reason: REASONS[result] ?? "something unexpected happened.",
      from,
      emailSubject: email.subject ?? null,
      ownerEmail: lead.owner_email ?? null,
      body: text || full.slice(0, 4000).trim(),
      fileCount: attached.length,
      files,
    });
    return passedOn ? done(result) : retry();
  } catch (e) {
    console.error("email reply: failed on", reference, "—", (e as Error).message);
    return retry();
  }
}
