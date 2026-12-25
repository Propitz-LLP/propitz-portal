import { CUSTOMER_STATUS, type CaseState, type EnquiryStatus } from "@/data/enquiries";
import { NOTIFY_EMAIL, esc, notificationHtml, sendEmail } from "@/lib/email";
import { CANONICAL_URL } from "@/lib/siteUrl";
import { REPLY_MARKER, replyAddress } from "@/lib/emailReply";

/* ------------------------------------------------------------------ */
/*  Updates to the customer when their case moves (Requirements v2.0,  */
/*  FR-NT-02: first response, information needed, work under way,      */
/*  completed, closed, reopened). Service messages, so they go whatever */
/*  the marketing preference (CON-NT-01). Email only for now; WhatsApp  */
/*  and SMS follow with Module H. No links to documents (CON-NT-02).    */
/* ------------------------------------------------------------------ */

export const STATUS_PAGE = `${CANONICAL_URL}/request-status`;

const REPLY_DOMAIN = (process.env.EMAIL_REPLY_DOMAIN ?? "").trim().toLowerCase();
const REPLY_SECRET = process.env.EMAIL_REPLY_SECRET ?? "";
const repliesOn = REPLY_DOMAIN.includes(".") && REPLY_SECRET.length >= 32;

/**
 * Where a customer's answer goes: the request's private address, so it
 * lands on the timeline (app/api/email/inbound). Until EMAIL_REPLY_DOMAIN
 * and EMAIL_REPLY_SECRET are set it is the team inbox, as before.
 */
export const customerReplyTo = (reference: string) =>
  repliesOn ? replyAddress(reference, REPLY_DOMAIN, REPLY_SECRET) : NOTIFY_EMAIL;

/** An email the customer can answer, with the line that separates their words from ours. */
export const answerable = (html: string) =>
  repliesOn ? `<p style="margin:0 0 14px;font-size:12px;color:#94a3b8">${REPLY_MARKER}</p>${html}` : html;

/** Which moves are worth telling the customer about, and the subject line. */
function subjectFor(from: EnquiryStatus | null, to: CaseState, reference: string): string | null {
  if (from === "closed") return `We have reopened your request ${reference}`;
  switch (to) {
    case "contacted":
      // First response only; a specialist stepping back is not news to them.
      return from === "new" ? `We are looking at your request ${reference}` : null;
    case "awaiting_data":
      return `We need something from you — ${reference}`;
    case "assigned":
      return `Your request ${reference} has moved to the next step`;
    case "completed":
      return `Your request ${reference} is complete`;
    case "closed":
      return `Your request ${reference} is closed`;
    default:
      return null;
  }
}

export async function emailCaseUpdate(input: {
  reference: string;
  email: string;
  name: string | null;
  from: EnquiryStatus | null;
  to: CaseState;
  /** Awaiting data: what is needed, as the team wrote it for the customer. */
  detail?: string | null;
}) {
  const subject = subjectFor(input.from, input.to, input.reference);
  if (!subject) return;

  const first = (input.name ?? "").split(/\s+/)[0] || "there";
  const status = CUSTOMER_STATUS[input.to];
  const html = notificationHtml(
    subject,
    `<p style="margin:0 0 10px">Hi ${esc(first)},</p>
     <p style="margin:0 0 10px"><strong>${esc(status.label)}.</strong> ${esc(status.message)}</p>${
       input.to === "awaiting_data" && input.detail
         ? `<p style="margin:0 0 10px"><strong>What we need from you:</strong></p><p style="margin:0 0 10px;padding:10px 12px;background:#fdf6e7;border-radius:8px;white-space:pre-wrap">${esc(input.detail)}</p>`
         : ""
     }
     <p style="margin:0 0 10px">Your reference is <strong>${esc(input.reference)}</strong>. You can check its status any time at ${esc(STATUS_PAGE)} with your reference and mobile number.</p>`,
    "You are receiving this because you have an open request with PropITZ. Reply to this email to reach the team."
  );
  await sendEmail({ to: input.email, subject, html: answerable(html), replyTo: customerReplyTo(input.reference) });
}

/** "Sign in to read and reply", where the customer can. */
const MY_REQUESTS = `${CANONICAL_URL}/account/requests`;

/**
 * A reply from the team, by email (FR-MS-07). The text is in the email
 * itself, so a customer without an account still gets it; with an
 * account it is also under My Requests. No documents or links to them
 * (CON-NT-02).
 */
export async function emailTeamReply(input: {
  reference: string;
  email: string;
  name: string | null;
  body: string;
}) {
  const first = (input.name ?? "").split(/\s+/)[0] || "there";
  const subject = `A message about your request ${input.reference}`;
  const html = notificationHtml(
    subject,
    `<p style="margin:0 0 10px">Hi ${esc(first)},</p>
     <p style="margin:0 0 10px">We have sent you a message about your request <strong>${esc(input.reference)}</strong>:</p>
     <p style="margin:0 0 10px;padding:10px 12px;background:#f4f6fb;border-radius:8px;white-space:pre-wrap">${esc(input.body)}</p>
     <p style="margin:0 0 10px">You can reply to this email, or sign in at ${esc(MY_REQUESTS)} with this email address to see the full history and reply there.</p>`,
    "You are receiving this because you have a request with PropITZ."
  );
  return sendEmail({ to: input.email, subject, html: answerable(html), replyTo: customerReplyTo(input.reference) });
}

/** A file a customer emailed: passed on to the team, never kept on the timeline. */
export type EmailedFile = { filename: string; path: string };

const FILES_LEFT_OUT = `<p style="margin:0 0 10px"><strong>Files:</strong> the customer attached files that are not included here. Open the email in Resend, under Emails → Receiving, to download them.</p>`;

/** Sends with the files; when they cannot be attached, sends without and says where they are. */
async function sendWithFiles(
  mail: { to: string; subject: string; replyTo?: string },
  html: (filesNote: string) => string,
  fileCount: number,
  files: EmailedFile[]
): Promise<boolean> {
  if (files.length) {
    const sent = await sendEmail({ ...mail, html: html(files.length < fileCount ? FILES_LEFT_OUT : ""), attachments: files });
    if (sent) return true;
  }
  return sendEmail({ ...mail, html: html(fileCount ? FILES_LEFT_OUT : "") });
}

/**
 * A customer replied under My Requests (FR-MS-05) or by email: tell the
 * owner, or the team inbox when nobody owns the case yet.
 */
export async function emailCustomerReplied(input: {
  reference: string;
  name: string | null;
  ownerEmail: string | null;
  status: string;
  body: string;
  customerEmail: string | null;
  /** Set when it came by email. */
  byEmail?: { fileCount: number; files: EmailedFile[] };
}) {
  const waiting = input.status === "awaiting_data";
  const subject = `${input.reference} · ${waiting ? "Customer replied to your request for information" : "Customer replied"}: ${input.name ?? "customer"}`;
  const html = (filesNote: string) => notificationHtml(
    subject,
    `<p style="margin:0 0 10px"><strong>${esc(input.name ?? "The customer")}</strong> wrote${input.byEmail ? " by email" : ""} on <strong>${esc(input.reference)}</strong>${waiting ? ", which is waiting for information from them. If this is what was asked for, resume the case" : ""}:</p>
     <p style="margin:0 0 10px;padding:10px 12px;background:#f4f6fb;border-radius:8px;white-space:pre-wrap">${esc(input.body)}</p>
     ${filesNote}<p style="margin:0 0 10px">It is marked unread in Enquiries at ${esc(`${CANONICAL_URL}/account/enquiries`)}. Answer there to keep your reply on the request; answering this email writes to the customer directly and is not saved.</p>`,
    input.byEmail ? "Sent because a customer answered one of our emails." : "Sent because a customer replied under My Requests."
  );
  return sendWithFiles(
    { to: input.ownerEmail ?? NOTIFY_EMAIL, subject, replyTo: input.customerEmail ?? undefined },
    html,
    input.byEmail?.fileCount ?? 0,
    input.byEmail?.files ?? []
  );
}

/**
 * An email answer that was not put on the timeline. Passed to the team
 * with the reason, so nothing a customer writes is lost.
 */
export async function emailUnfiledReply(input: {
  reference: string;
  reason: string;
  from: string;
  emailSubject: string | null;
  ownerEmail: string | null;
  body: string;
  fileCount: number;
  files: EmailedFile[];
}) {
  const subject = `${input.reference} · Email not added to the request`;
  return sendWithFiles(
    { to: input.ownerEmail ?? NOTIFY_EMAIL, subject, replyTo: input.from },
    (filesNote) =>
      notificationHtml(
        subject,
        `<p style="margin:0 0 10px">An email about <strong>${esc(input.reference)}</strong> from <strong>${esc(input.from)}</strong> was not added to the request: ${esc(input.reason)}</p>
     <p style="margin:0 0 6px"><strong>Subject:</strong> ${esc(input.emailSubject ?? "(none)")}</p>
     <p style="margin:0 0 10px;padding:10px 12px;background:#fdf6e7;border-radius:8px;white-space:pre-wrap">${esc(input.body || "(no text)")}</p>
     ${filesNote}`,
        "Check who it is from before you answer or share anything about the request."
      ),
    input.fileCount,
    input.files
  );
}
