"use client";

import { useActionState, useState } from "react";
import { submitLead } from "@/app/leads/actions";
import type { LeadState } from "@/data/leads";
import { STRESSED_ROLES, enquiry } from "@/data/stressedAssets";
import { whatsappHref } from "@/data/site";
import { IconWhatsApp } from "@/components/Icon";
import MobileField from "@/components/MobileField";
import FormPrivacyNotice from "@/components/FormPrivacyNotice";
import ReferenceBox from "@/components/ReferenceBox";
import { CampaignField } from "@/components/CampaignCapture";
import TurnstileField, { TURNSTILE_ENABLED } from "@/components/Turnstile";
import { field } from "@/components/fieldClass";

const label = "mb-1.5 block text-sm font-medium text-ink";
const initial: LeadState = {};
const PANEL = "rounded-3xl bg-surface p-6 shadow-[var(--shadow-card)] ring-1 ring-line sm:p-8";

/**
 * The Stressed Asset Resolution enquiry: name, email or mobile, role, asset
 * location and a short description, with company optional. Saved through
 * the same path as Start a Request, so it becomes a case with a reference.
 */
export default function StressedAssetForm() {
  const [state, action, pending] = useActionState(submitLead, initial);
  const [badMobile, setBadMobile] = useState(false);
  const [human, setHuman] = useState(!TURNSTILE_ENABLED);

  if (state.ok) {
    return (
      <div className={PANEL} role="status">
        <p className="text-xl font-semibold text-ink">{enquiry.thanks}</p>
        {state.reference && <ReferenceBox reference={state.reference} />}
        {state.respondBy && (
          <p className="mt-3 leading-relaxed text-body">
            <strong className="font-semibold text-ink">What happens next:</strong> we will contact you{" "}
            <strong className="font-semibold text-ink">{state.respondBy}</strong>.
          </p>
        )}
        <a
          href={whatsappHref(
            state.reference
              ? `Hi PropITZ, about my stressed asset enquiry ${state.reference}.`
              : "Hi PropITZ, I have just sent a stressed asset enquiry on your website."
          )}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-ghost mt-6 gap-2.5 py-3.5 text-[15px]"
        >
          <IconWhatsApp size={17} className="text-whatsapp" />
          Follow up on WhatsApp
        </a>
      </div>
    );
  }

  return (
    <form action={action} className={PANEL}>
      <input type="hidden" name="source" value="request" />
      <input type="hidden" name="form" value="stressed-asset" />
      <input type="hidden" name="page" value="services/stressed-asset-resolution" />
      <CampaignField />
      {/* honeypot: a field named "company" that people never see */}
      <input type="text" name="company" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={label} htmlFor="sa-name">Name</label>
          <input id="sa-name" name="name" required maxLength={120} autoComplete="name" className={field} placeholder="Your name" />
        </div>
        <div>
          <label className={label} htmlFor="sa-org">
            Company <span className="font-normal text-muted">(optional)</span>
          </label>
          <input id="sa-org" name="organisation" maxLength={160} autoComplete="organization" className={field} />
        </div>
        <div>
          <label className={label} htmlFor="sa-email">Email</label>
          <input id="sa-email" type="email" name="email" maxLength={200} autoComplete="email" className={field} placeholder="you@example.com" />
        </div>
        <MobileField onInvalidChange={setBadMobile} required={false} />
        <p className="-mt-2 text-[13px] text-muted sm:col-span-2">An email address or a mobile number is enough; both is fine.</p>
        <div>
          <label className={label} htmlFor="sa-role">Your role</label>
          <select id="sa-role" name="role" required defaultValue="" className={field}>
            <option value="" disabled>
              Choose one
            </option>
            {STRESSED_ROLES.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={label} htmlFor="sa-location">Asset location</label>
          <input id="sa-location" name="location" required maxLength={200} className={field} placeholder="City, area or project" />
        </div>
        <div className="sm:col-span-2">
          <label className={label} htmlFor="sa-description">Short description</label>
          <textarea
            id="sa-description"
            name="description"
            required
            rows={4}
            maxLength={1700}
            className={field}
            placeholder="What the asset is, and what is holding up progress"
          />
        </div>
      </div>

      <TurnstileField pending={pending} onVerifiedChange={setHuman} action="request" />
      {state.error && <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{state.error}</p>}

      <button
        type="submit"
        disabled={pending || badMobile || !human}
        className="btn-primary mt-5 w-full justify-center py-3.5 text-[15px] disabled:opacity-60 sm:w-auto sm:px-8"
      >
        {pending ? "Sending…" : enquiry.submit}
      </button>
      <FormPrivacyNotice className="mt-5" />
    </form>
  );
}
