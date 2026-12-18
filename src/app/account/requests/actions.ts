"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { RATE_LIMITED, withinRateLimit } from "@/lib/rateLimit";
import { emailCustomerReplied } from "@/lib/caseEmails";
import { isReference } from "@/lib/myRequests";

export type ReplyState = { ok?: boolean; error?: string; sentAt?: number };

/**
 * A customer replies on their own request (Requirements v2.0, FR-MS-05).
 * my_request_reply() checks the request is theirs and still open, writes
 * the message and marks the case unread for the team; this tells the
 * owner (or the team inbox) by email.
 */
export async function replyToRequest(_prev: ReplyState, formData: FormData): Promise<ReplyState> {
  const reference = String(formData.get("reference") ?? "").trim().toUpperCase();
  const body = String(formData.get("message") ?? "").trim();

  if (!isReference(reference)) return { error: "That request could not be found." };
  if (!body) return { error: "Please write your message first." };
  if (body.length > 4000) return { error: "Please keep it under 4,000 characters." };
  if (!(await withinRateLimit("request-reply"))) return { error: RATE_LIMITED };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Please sign in again to reply." };

  const { data, error } = await supabase.rpc("my_request_reply", {
    p_reference: reference,
    p_body: body,
  });

  if (error) {
    if (error.code === "P0002") return { error: "That request could not be found." };
    if (error.code === "P0001" && /closed/.test(error.message))
      return { error: "This request is closed. Start a new request, or message us on WhatsApp and quote the reference." };
    if (error.code === "PGRST202") return { error: "Replies are not switched on yet. Please message us on WhatsApp." };
    console.error("my requests: reply refused —", error.message);
    return { error: "Your message could not be sent just now. Please try again." };
  }

  const sent = data as { reference?: string; status?: string; name?: string | null; owner_email?: string | null } | null;
  await emailCustomerReplied({
    reference,
    name: sent?.name ?? null,
    ownerEmail: sent?.owner_email ?? null,
    status: sent?.status ?? "",
    body,
    customerEmail: user.email ?? null,
  }).catch((e) => console.error("my requests: team email failed —", (e as Error).message));

  revalidatePath(`/account/requests/${reference}`);
  revalidatePath("/account/requests");
  return { ok: true, sentAt: Date.now() };
}
