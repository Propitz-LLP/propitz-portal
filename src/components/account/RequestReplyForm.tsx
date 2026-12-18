"use client";

import { useActionState } from "react";
import { replyToRequest, type ReplyState } from "@/app/account/requests/actions";
import { field } from "@/components/fieldClass";

const initial: ReplyState = {};

/**
 * The customer's reply box on one request (FR-MS-05). The form is keyed
 * on the last send, so a sent message clears the box.
 */
export default function RequestReplyForm({ reference, awaiting }: { reference: string; awaiting: boolean }) {
  const [state, action, pending] = useActionState(replyToRequest, initial);

  return (
    <form key={state.sentAt ?? 0} action={action} className="mt-6">
      <input type="hidden" name="reference" value={reference} />
      <label htmlFor="reply" className="mb-1.5 block text-sm font-medium text-ink">
        {awaiting ? "Reply with what we asked for" : "Send us a message"}
      </label>
      <textarea
        id="reply"
        name="message"
        required
        rows={4}
        maxLength={4000}
        placeholder={
          awaiting
            ? "Tell us what you are sending, or answer our question. Documents can be sent on WhatsApp for now."
            : "Ask a question or add something we should know."
        }
        className={field}
      />
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button type="submit" disabled={pending} className="btn-primary justify-center px-6 py-3 text-[15px] disabled:opacity-60">
          {pending ? "Sending…" : "Send message"}
        </button>
        {state.ok && (
          <p role="status" className="text-sm font-semibold text-emerald-800">
            Sent. Your coordinator will see it here.
          </p>
        )}
        {state.error && (
          <p role="alert" className="text-sm text-red-700">
            {state.error}
          </p>
        )}
      </div>
    </form>
  );
}
