import { CUSTOMER_STATUS, type CaseState, type EnquiryStatus } from "@/data/enquiries";
import { NOTIFY_EMAIL, esc, notificationHtml, sendEmail } from "@/lib/email";
import { CANONICAL_URL } from "@/lib/siteUrl";

/* ------------------------------------------------------------------ */
/*  Updates to the customer when their case moves (Requirements v2.0,  */
/*  FR-NT-02: first response, information needed, work under way,      */
/*  completed, closed, reopened). Service messages, so they go whatever */
/*  the marketing preference (CON-NT-01). Email only for now; WhatsApp  */
/*  and SMS follow with Module H. No links to documents (CON-NT-02).    */
/* ------------------------------------------------------------------ */

export const STATUS_PAGE = `${CANONICAL_URL}/request-status`;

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
  await sendEmail({ to: input.email, subject, html, replyTo: NOTIFY_EMAIL });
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
  return sendEmail({ to: input.email, subject, html, replyTo: NOTIFY_EMAIL });
}

/**
 * A customer replied under My Requests (FR-MS-05): tell the owner, or
 * the team inbox when nobody owns the case yet.
 */
export async function emailCustomerReplied(input: {
  reference: string;
  name: string | null;
  ownerEmail: string | null;
  status: string;
  body: string;
  customerEmail: string | null;
}) {
  const waiting = input.status === "awaiting_data";
  const subject = `${input.reference} · ${waiting ? "Customer replied to your request for information" : "Customer replied"}: ${input.name ?? "customer"}`;
  const html = notificationHtml(
    subject,
    `<p style="margin:0 0 10px"><strong>${esc(input.name ?? "The customer")}</strong> wrote on <strong>${esc(input.reference)}</strong>${waiting ? ", which is waiting for information from them. If this is what was asked for, resume the case" : ""}:</p>
     <p style="margin:0 0 10px;padding:10px 12px;background:#f4f6fb;border-radius:8px;white-space:pre-wrap">${esc(input.body)}</p>
     <p style="margin:0 0 10px">It is marked unread in Enquiries at ${esc(`${CANONICAL_URL}/account/enquiries`)}.</p>`,
    "Sent because a customer replied under My Requests."
  );
  return sendEmail({
    to: input.ownerEmail ?? NOTIFY_EMAIL,
    subject,
    html,
    replyTo: input.customerEmail ?? undefined,
  });
}
