import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import PageHero from "@/components/PageHero";
import { IconWhatsApp } from "@/components/Icon";
import { RequestStatusChip, requestDate } from "@/components/account/RequestBits";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { listMyRequests } from "@/lib/myRequests";
import { pendingFirstResponse } from "@/data/responseTimes";
import { requestHref } from "@/data/leads";
import { IMG, whatsappHref } from "@/data/site";

// Customer data: never indexed (FR-DA-09).
export const metadata: Metadata = {
  title: "My Requests",
  robots: { index: false, follow: false },
};

/**
 * My Requests (Requirements v2.0, FR-MS-03, FR-DA-10): every request the
 * signed-in customer has made, newest first, in their own words.
 */
export default async function MyRequestsPage() {
  if (!isSupabaseConfigured) redirect("/login");
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login?redirect=/account/requests");

  const { requests, problem } = await listMyRequests();
  const open = requests.filter((r) => r.status !== "closed");
  const closed = requests.filter((r) => r.status === "closed");

  return (
    <>
      <PageHero title="My Requests" crumb="My Requests" image={`${IMG}/hero-bg-image.jpg`} />
      <section className="section">
        <div className="container-px">
          <div className="mx-auto max-w-3xl">
            <div className="flex flex-wrap items-center gap-3">
              <Link href={requestHref()} className="btn-primary justify-center px-6 py-3 text-[15px]">
                Start a New Request
              </Link>
              <a
                href={whatsappHref("Hi PropITZ, I need help with a property.")}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-ghost justify-center gap-2 px-5 py-3 text-[15px]"
              >
                <IconWhatsApp size={17} className="text-whatsapp" />
                WhatsApp
              </a>
              <Link href="/account" className="ml-auto text-sm font-semibold text-brand underline-offset-4 hover:underline">
                My Account
              </Link>
            </div>

            {problem && (
              <p role="alert" className="mt-8 rounded-2xl bg-amber-50 p-4 text-sm text-amber-900 ring-1 ring-amber-200">
                {problem === "not-ready"
                  ? "Your requests will appear here shortly. Until then, check a request's status with its reference and mobile number."
                  : "We could not load your requests just now. Please refresh the page in a minute."}{" "}
                <Link href="/request-status" className="font-semibold underline underline-offset-4">
                  Check a request
                </Link>
              </p>
            )}

            {!problem && requests.length === 0 && (
              <div className="mt-8 rounded-3xl bg-surface p-6 shadow-[var(--shadow-card)] ring-1 ring-line sm:p-8">
                <h2 className="text-2xl">No requests yet</h2>
                <p className="mt-2 leading-relaxed text-body">
                  Requests you send while signed in, or with the email address{" "}
                  <strong className="font-semibold text-ink">{user.email}</strong>, appear here.
                </p>
                <p className="mt-2 leading-relaxed text-body">
                  Sent one with a mobile number only?{" "}
                  <Link href="/request-status" className="font-semibold text-brand underline-offset-4 hover:underline">
                    Check it with its reference and mobile number
                  </Link>
                  .
                </p>
              </div>
            )}

            {open.length > 0 && <RequestGroup title="Open" requests={open} />}
            {closed.length > 0 && <RequestGroup title="Closed" requests={closed} />}

            {requests.length > 0 && (
              <p className="mt-8 text-[13px] leading-relaxed text-muted">
                Shown here: requests sent while signed in, or with {user.email}. Missing one sent with a mobile
                number only?{" "}
                <Link href="/request-status" className="font-semibold text-brand underline-offset-4 hover:underline">
                  Check it here
                </Link>
                .
              </p>
            )}
          </div>
        </div>
      </section>
    </>
  );
}

/** The first-contact promise on a new request, while it still lies ahead. */
const promise = (r: { requirement: string | null; createdAt: string }) =>
  pendingFirstResponse(r.requirement, new Date(r.createdAt), new Date());

function RequestGroup({ title, requests }: { title: string; requests: Awaited<ReturnType<typeof listMyRequests>>["requests"] }) {
  return (
    <section className="mt-8" aria-label={`${title} requests`}>
      <h2 className="mb-3 text-[11.5px] font-bold uppercase tracking-[0.09em] text-faint">{title}</h2>
      <ul className="space-y-3">
        {requests.map((r) => (
          <li key={r.reference}>
            <Link
              href={`/account/requests/${r.reference}`}
              className="block rounded-2xl bg-surface p-5 shadow-[var(--shadow-card)] ring-1 ring-line transition-colors hover:ring-brand sm:p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[15px] font-semibold tracking-wide text-ink">{r.reference}</span>
                <RequestStatusChip status={r.status} />
              </div>
              <p className="mt-2 text-[15px] font-semibold text-ink">
                {r.requirement ?? (r.source === "seller" ? "Selling a property" : "Property request")}
              </p>
              {r.location && <p className="text-sm text-body">{r.location}</p>}
              <p className="mt-2 text-[13px] text-muted">
                Sent on {requestDate(r.createdAt)} · Last update on {requestDate(r.lastActivityAt)}
              </p>
              {r.status === "awaiting_data" && (
                <p className="mt-2 text-[13px] font-semibold text-amber-900">We need something from you — open to see what.</p>
              )}
              {r.status === "new" && r.source === "request" && promise(r) && (
                <p className="mt-2 text-[13px] text-body">We will contact you {promise(r)}.</p>
              )}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
