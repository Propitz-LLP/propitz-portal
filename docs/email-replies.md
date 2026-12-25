# Replies by email

A customer answers one of our emails as normal, and the answer appears on their request (My Requests and the Enquiries console). The case turns unread and its owner is emailed, or the team inbox when nobody owns it.

Until the setup below is done, nothing changes: answers go to the team inbox (`NOTIFY_EMAIL`).

## What happens to an answer

| The email | What happens |
|---|---|
| From the customer's own address, and genuine | Added to the request; the owner is told |
| Has files | The text is added with the file names. The files go to the owner by email and are not stored on the site |
| From another address, or the sender cannot be confirmed as genuine | Not added. The team gets it with the reason |
| The request is closed | Not added. The owner gets it |
| Out-of-office and other automatic mail | Ignored |
| Wrong or missing private code | Ignored |

"The customer's own address" is the email on the request, or the confirmed email of the account that sent it.

## Setup, in this order

1. **Database.** Run `supabase/migrations/20261222_email_replies.sql` in the Supabase SQL Editor.
2. **Deploy** this code to the live site.
3. **Receiving domain.** In Resend, open Domains, add `reply.propitz.com` and turn on receiving. Add the DNS records Resend shows, including the MX record, exactly as shown. They must be on `reply`, never on `propitz.com` itself: that would stop your normal mailbox. Wait until Resend says "verified".
4. **Webhook.** In Resend, open Webhooks and add `https://www.propitz.com/api/email/inbound` for the event `email.received` only. Copy its signing secret (`whsec_…`).
5. **API key.** Reading received emails needs a key with full access. If the current key can only send, create a second one with full access.
6. **Vercel variables, Production only.** Add these and redeploy:
   - `EMAIL_REPLY_SECRET`: 32 or more random characters
   - `RESEND_WEBHOOK_SECRET`: from step 4
   - `RESEND_INBOUND_API_KEY`: from step 5, only if you made a second key
7. **Switch it on.** Add `EMAIL_REPLY_DOMAIN` = `reply.propitz.com`, Production only, and redeploy. Emails sent from now on can be answered.

To switch it off, remove `EMAIL_REPLY_DOMAIN` and redeploy. Leave the rest in place, so answers to emails already sent still arrive.

## Good to know

- Emails sent before step 7 still go to the team inbox when answered.
- Do not change `EMAIL_REPLY_SECRET` once it is in use. Answers to earlier emails would be ignored.
- Received emails count towards the Resend monthly quota, and Resend keeps its own copy.
- If answers stop arriving, look at Resend → Webhooks. Resend retries for about a day, then switches a failing webhook off.
