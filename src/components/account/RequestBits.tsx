import { CUSTOMER_STATUS, type CaseState } from "@/data/enquiries";

/* Shared pieces of the customer's My Requests pages. */

/** "16 December 2026", in Indian time whatever the server's zone. */
export const requestDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });

/** "16 Dec, 3:05 pm", in Indian time. */
export const requestTime = (iso: string) =>
  new Date(iso).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Asia/Kolkata",
  });

/** Muted tones; the label always carries the meaning (FR-DA-11). */
const TONE: Record<CaseState, string> = {
  new: "bg-brand-50 text-brand-dark ring-brand-100",
  contacted: "bg-brand-50 text-brand-dark ring-brand-100",
  awaiting_data: "bg-amber-50 text-amber-900 ring-amber-200",
  assigned: "bg-brand-50 text-brand-dark ring-brand-100",
  in_progress: "bg-brand-50 text-brand-dark ring-brand-100",
  completed: "bg-emerald-50 text-emerald-900 ring-emerald-200",
  closed: "bg-bg-alt text-body ring-line",
};

/** The state in the customer's words (FR-DA-10), as a chip. */
export function RequestStatusChip({ status }: { status: CaseState }) {
  return (
    <span className={`inline-flex rounded-full px-3 py-1 text-[12.5px] font-semibold ring-1 ${TONE[status]}`}>
      {CUSTOMER_STATUS[status].label}
    </span>
  );
}
