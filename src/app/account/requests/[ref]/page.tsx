import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import PageHero from "@/components/PageHero";
import { IconWhatsApp } from "@/components/Icon";
import RequestReplyForm from "@/components/account/RequestReplyForm";
import { RequestStatusChip, requestDate, requestTime } from "@/components/account/RequestBits";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getMyRequest, isReference, type MyRequestDetail, type MyTimelineEntry } from "@/lib/myRequests";
import { CUSTOMER_STATUS } from "@/data/enquiries";
import { pendingFirstResponse } from "@/data/responseTimes";
import { requestHref } from "@/data/leads";
import { IMG, whatsappHref } from "@/data/site";

// Customer data: never indexed (FR-DA-09).
export const metadata: Metadata = {
  title: "My Request",
  robots: { index: false, follow: false },
};

/** How a team-opened request arrived, in the customer's words. */
const ORIGIN_WORDS: Record<string, string> = {
  phone: "by phone",
  whatsapp: "on WhatsApp",
  email: "by email",
  walk_in: "at our office",
  centre: "at a PropITZ centre",
  referral: "through a referral",
};

/**
 * One request (FR-MS-03/05): where it stands, what is needed from the
 * customer, the customer-visible history, and a reply box. The database
 * returns only customer-visible entries; nothing is filtered here.
 */
export default async function MyRequestPage({ params }: { params: Promise<{ ref: string }> }) {
  const { ref } = await params;
  const reference = decodeURIComponent(ref).toUpperCase();
  if (!isReference(reference)) notFound();

  if (!isSupabaseConfigured) redirect("/login");
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect(`/login?redirect=${encodeURIComponent(`/account/requests/${reference}`)}`);

  const { request, timeline } = await getMyRequest(reference);
  if (!request) notFound();

  const status = CUSTOMER_STATUS[request.status];
  const closed = request.status === "closed";
  const awaiting = request.status === "awaiting_data";
  // What is awaited from them: the latest information request.
  const asked = awaiting ? [...timeline].reverse().find((e) => e.type === "data_request")?.body : null;
  const promise =
    request.status === "new" && request.source === "request"
      ? pendingFirstResponse(request.requirement, new Date(request.createdAt), new Date())
      : null;

  return (
    <>
      <PageHero title={reference} crumb="My Requests" image={`${IMG}/hero-bg-image.jpg`} />
      <section className="section">
        <div className="container-px">
          <div className="mx-auto max-w-3xl">
            <Link href="/account/requests" className="text-sm font-semibold text-brand underline-offset-4 hover:underline">
              ← All my requests
            </Link>

            {/* Where it stands */}
            <div className="mt-4 rounded-3xl bg-surface p-6 shadow-[var(--shadow-card)] ring-1 ring-line sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-2xl">
                  {request.requirement ?? (request.source === "seller" ? "Selling a property" : "Your request")}
                </h2>
                <RequestStatusChip status={request.status} />
              </div>
              {request.location && <p className="mt-1 text-body">{request.location}</p>}
              <p className="mt-4 leading-relaxed text-body">
                <strong className="font-semibold text-ink">{status.label}.</strong> {status.message}
              </p>
              {promise && (
                <p className="mt-2 leading-relaxed text-body">
                  <strong className="font-semibold text-ink">What happens next:</strong> we will contact you {promise}.
                </p>
              )}
              {asked && (
                <div className="mt-4 rounded-2xl bg-amber-50 p-4 ring-1 ring-amber-200">
                  <p className="text-[12px] font-bold uppercase tracking-[0.08em] text-amber-900">What we need from you</p>
                  <p className="mt-1 whitespace-pre-wrap leading-relaxed text-ink">{asked}</p>
                </div>
              )}
              <p className="mt-4 text-[13px] text-muted">Sent on {requestDate(request.createdAt)}</p>
            </div>

            {/* History */}
            <section aria-label="History" className="mt-8">
              <h2 className="mb-3 text-[11.5px] font-bold uppercase tracking-[0.09em] text-faint">History</h2>
              <ol className="space-y-3">
                <First request={request} />
                {timeline.map((e) => (
                  <Entry key={e.seq} entry={e} />
                ))}
              </ol>
            </section>

            {/* Reply */}
            <div className="mt-8 rounded-3xl bg-surface p-6 shadow-[var(--shadow-card)] ring-1 ring-line sm:p-8">
              {closed ? (
                <>
                  <h2 className="text-xl">This request is closed</h2>
                  <p className="mt-2 leading-relaxed text-body">
                    Need something more? Start a new request, or message us on WhatsApp and quote {reference}.
                  </p>
                  <Link href={requestHref()} className="btn-primary mt-4 justify-center px-6 py-3 text-[15px]">
                    Start a New Request
                  </Link>
                </>
              ) : (
                <>
                  <h2 className="text-xl">Messages</h2>
                  <p className="mt-1 text-sm leading-relaxed text-body">
                    Your coordinator sees your message and replies here and by email.
                  </p>
                  <RequestReplyForm reference={reference} awaiting={awaiting} />
                </>
              )}
              <a
                href={whatsappHref(`Hi PropITZ, about my request ${reference}.`)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-ghost mt-4 justify-center gap-2 px-5 py-3 text-[15px]"
              >
                <IconWhatsApp size={17} className="text-whatsapp" />
                WhatsApp us about {reference}
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

/** The request itself, as the first entry. */
function First({ request }: { request: MyRequestDetail }) {
  const byTeam = request.origin && request.origin !== "web_form";
  return (
    <li className="rounded-2xl bg-surface p-4 ring-1 ring-line sm:p-5">
      <p className="text-[13px] font-semibold text-ink">
        {byTeam
          ? `We opened this request after you contacted us ${ORIGIN_WORDS[request.origin!] ?? ""}`.trim()
          : "You sent this request"}
      </p>
      {request.message && <p className="mt-1.5 whitespace-pre-wrap leading-relaxed text-body">{request.message}</p>}
      <p className="mt-1.5 text-[12px] text-muted">{requestTime(request.createdAt)}</p>
    </li>
  );
}

function Entry({ entry: e }: { entry: MyTimelineEntry }) {
  if (e.type === "status_change") {
    return (
      <li className="px-1 text-[13px] text-body">
        Status: <strong className="font-semibold text-ink">{e.toStatus ? CUSTOMER_STATUS[e.toStatus].label : "Updated"}</strong>
        <span className="text-muted"> · {requestTime(e.createdAt)}</span>
      </li>
    );
  }

  const mine = e.fromCustomer;
  const heading = mine ? "You" : e.type === "data_request" ? "PropITZ asked for" : "PropITZ";
  return (
    <li
      className={`rounded-2xl p-4 ring-1 sm:p-5 ${
        mine ? "ml-6 bg-bg-alt ring-line sm:ml-12" : e.type === "data_request" ? "mr-6 bg-amber-50 ring-amber-200 sm:mr-12" : "mr-6 bg-brand-50 ring-brand-100 sm:mr-12"
      }`}
    >
      <p className="text-[13px] font-semibold text-ink">{heading}</p>
      {e.body && <p className="mt-1 whitespace-pre-wrap leading-relaxed text-ink">{e.body}</p>}
      <p className="mt-1.5 text-[12px] text-muted">{requestTime(e.createdAt)}</p>
    </li>
  );
}
