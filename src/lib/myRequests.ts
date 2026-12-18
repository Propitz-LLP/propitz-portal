import { createClient } from "@/lib/supabase/server";
import { isEnquiryStatus, type CaseState } from "@/data/enquiries";

/* ------------------------------------------------------------------ */
/*  A signed-in customer's own requests (Requirements v2.0, FR-MS-03).  */
/*                                                                     */
/*  Read through the database functions in the 20261216 migration,     */
/*  which decide what is "mine" (sent while signed in, or with the     */
/*  account's confirmed email) and return only customer-visible        */
/*  entries. Nothing here filters for visibility: that is the          */
/*  database's job (CON-MS-01), so a mistake here cannot leak a note.  */
/* ------------------------------------------------------------------ */

export type MyRequest = {
  reference: string;
  /** "request" (Start a Request) or "seller" (Sell callback). */
  source: string;
  status: CaseState;
  requirement: string | null;
  location: string | null;
  createdAt: string;
  lastActivityAt: string;
};

export type MyRequestDetail = MyRequest & {
  origin: string | null;
  channel: string | null;
  message: string | null;
};

export type MyTimelineEntry = {
  seq: number;
  type: "status_change" | "data_request" | "reply" | "customer_message";
  body: string | null;
  toStatus: CaseState | null;
  fromCustomer: boolean;
  createdAt: string;
};

/** Why a read came back empty, when it was not simply "you have none". */
export type ReadProblem = "not-ready" | "failed" | null;

type Row = Record<string, unknown>;
const str = (v: unknown) => (typeof v === "string" && v !== "" ? v : null);
const state = (v: unknown): CaseState =>
  isEnquiryStatus(v) && v !== "open" ? (v as CaseState) : "new";

function problem(error: { code?: string; message: string } | null): ReadProblem {
  if (!error) return null;
  // The migration has not been run yet.
  if (error.code === "PGRST202" || error.code === "42883") return "not-ready";
  console.error("my requests: read failed —", error.message);
  return "failed";
}

function toRequest(r: Row): MyRequest {
  const createdAt = String(r.created_at ?? "");
  return {
    reference: String(r.reference ?? ""),
    source: String(r.source ?? "request"),
    status: state(r.status),
    requirement: str(r.requirement),
    location: str(r.property_location),
    createdAt,
    lastActivityAt: str(r.last_activity_at) ?? str(r.status_changed_at) ?? createdAt,
  };
}

export async function listMyRequests(): Promise<{ requests: MyRequest[]; problem: ReadProblem }> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("my_requests");
  return { requests: ((data as Row[] | null) ?? []).map(toRequest), problem: problem(error) };
}

export async function getMyRequest(reference: string): Promise<{
  request: MyRequestDetail | null;
  timeline: MyTimelineEntry[];
  problem: ReadProblem;
}> {
  const supabase = await createClient();
  const [one, events] = await Promise.all([
    supabase.rpc("my_request", { p_reference: reference }),
    supabase.rpc("my_request_timeline", { p_reference: reference }),
  ]);
  const err = problem(one.error ?? events.error);
  const row = ((one.data as Row[] | null) ?? [])[0];
  if (!row) return { request: null, timeline: [], problem: err };

  const request: MyRequestDetail = {
    ...toRequest(row),
    origin: str(row.origin),
    channel: str(row.preferred_channel),
    message: str(row.message),
  };
  const timeline = ((events.data as Row[] | null) ?? [])
    .filter((e) => ["status_change", "data_request", "reply", "customer_message"].includes(String(e.type)))
    .map((e) => ({
      seq: Number(e.seq),
      type: e.type as MyTimelineEntry["type"],
      body: str(e.body),
      toStatus: e.to_status ? state(e.to_status) : null,
      fromCustomer: e.from_customer === true,
      createdAt: String(e.created_at ?? ""),
    }));
  return { request, timeline, problem: err };
}

/** The reference format, so a mistyped URL never reaches the database. */
export const isReference = (v: string) => /^PRZ-\d{4}-\d{4,}$/i.test(v);
