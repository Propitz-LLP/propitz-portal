/* Run with `npm run test:data` (Node's built-in runner, no build step). */

import { test } from "node:test";
import assert from "node:assert/strict";
import {
  MAX_BODY,
  REPLY_MARKER,
  bareAddress,
  htmlToText,
  isAuthenticated,
  isAutomatic,
  newText,
  realAttachments,
  referenceFromRecipients,
  replyAddress,
  timelineBody,
  verifyWebhook,
} from "./emailReply.ts";

const SECRET = "test-only-secret-test-only-secret-1234";

test("the private address leads back to its request", () => {
  const to = replyAddress("PRZ-2612-0004", "reply.example.com", SECRET);
  assert.match(to, /^prz-2612-0004\.[0-9a-f]{20}@reply\.example\.com$/);
  assert.ok(to.indexOf("@") <= 64);
  assert.equal(referenceFromRecipients(["other@example.com", `PropITZ <${to}>`], SECRET), "PRZ-2612-0004");
  assert.equal(referenceFromRecipients([to.toUpperCase()], SECRET), "PRZ-2612-0004");
});

test("a code from one request does not open another, nor under another secret", () => {
  const to = replyAddress("PRZ-2612-0004", "reply.example.com", SECRET);
  assert.equal(referenceFromRecipients([to.replace("0004", "0005")], SECRET), null);
  assert.equal(referenceFromRecipients([to], `${SECRET}x`), null);
  assert.equal(referenceFromRecipients(["prz-2612-0004@reply.example.com"], SECRET), null);
  assert.equal(referenceFromRecipients([], SECRET), null);
});

test("webhook signature: Svix's published example, and tampering", () => {
  const secret = "whsec_plJ3nmyCDGBKInavdOK15jsl";
  const body = '{"event_type":"ping","data":{"success":true}}';
  const head = {
    id: "msg_loFOjxBNrRLzqYUf",
    timestamp: "1731705121",
    signature: "v1,rAvfW3dJ/X/qxhsaXPOyyCGmRKsaKWcsNccKXlIktD0=",
  };
  const now = new Date(1731705121 * 1000);
  assert.equal(verifyWebhook(body, head, secret, now), true);
  assert.equal(verifyWebhook(body, { ...head, signature: `v1,AAAA ${head.signature}` }, secret, now), true);
  assert.equal(verifyWebhook(body + " ", head, secret, now), false);
  assert.equal(verifyWebhook(body, { ...head, id: "msg_other" }, secret, now), false);
  assert.equal(verifyWebhook(body, { ...head, signature: null }, secret, now), false);
  assert.equal(verifyWebhook(body, head, "", now), false);
  // Six minutes later it is a replay.
  assert.equal(verifyWebhook(body, head, secret, new Date(now.getTime() + 6 * 60_000)), false);
});

test("only a sender whose domain vouches for them is believed", () => {
  assert.equal(isAuthenticated({ dkim: "pass", dmarc: "pass" }), true);
  assert.equal(isAuthenticated({ dkim: "pass", dmarc: "gray" }), true);
  assert.equal(isAuthenticated({ dkim: "pass", dmarc: "fail" }), false);
  assert.equal(isAuthenticated({ dkim: "gray", dmarc: "gray" }), false);
  assert.equal(isAuthenticated(null), false);
});

test("addresses are read out of the From header", () => {
  assert.equal(bareAddress("Asha K <Asha@Example.com>"), "asha@example.com");
  assert.equal(bareAddress(" asha@example.com "), "asha@example.com");
});

test("automatic mail is recognised", () => {
  assert.equal(isAutomatic({ "Auto-Submitted": "auto-replied" }, "a@b.com"), true);
  assert.equal(isAutomatic({ precedence: "bulk" }, "a@b.com"), true);
  assert.equal(isAutomatic({}, "MAILER-DAEMON@b.com"), true);
  assert.equal(isAutomatic({ "auto-submitted": "no" }, "a@b.com"), false);
  assert.equal(isAutomatic(null, "a@b.com"), false);
});

test("Gmail: the quoted original goes", () => {
  assert.equal(
    newText(`Yes, Tuesday works.\r\n\r\nThanks\r\nAsha\r\n\r\nOn Tue, 22 Dec 2026 at 10:15, PropITZ <noreply@propitz.com>\r\nwrote:\r\n\r\n> ${REPLY_MARKER}\r\n> Hi Asha,\r\n`),
    "Yes, Tuesday works.\n\nThanks\nAsha"
  );
});

test("a sentence starting with On is the customer talking", () => {
  assert.equal(
    newText("On Monday I can come at 5.\nOn Tuesday I cannot.\nOn Tue, 22 Dec 2026, PropITZ wrote:\n> Hi"),
    "On Monday I can come at 5.\nOn Tuesday I cannot."
  );
  assert.equal(newText("On Monday I can come at 5."), "On Monday I can come at 5.");
});

test("Outlook: header block and rule", () => {
  assert.equal(newText("Attached.\n\nFrom: PropITZ <noreply@propitz.com>\nSent: 22 December 2026 10:15\nTo: Asha\n\nHi"), "Attached.");
  assert.equal(newText("Attached.\n\n________________________________\nFrom: PropITZ\nSent: x\n\nHi"), "Attached.");
});

test("another language: the marker still separates", () => {
  assert.equal(
    newText(`Danke, passt.\n\nAm 22.12.2026 um 10:15 schrieb PropITZ <noreply@propitz.com>:\n\n${REPLY_MARKER}\nHi Asha`),
    "Danke, passt."
  );
});

test("signatures go, the message stays", () => {
  assert.equal(newText("Fine by me.\n\nSent from my iPhone"), "Fine by me.");
  assert.equal(newText("Fine by me.\n-- \nAsha\n+91 90000 00000"), "Fine by me.");
});

test("written underneath the quote", () => {
  assert.equal(newText(`On Tue, 22 Dec 2026, PropITZ wrote:\n> ${REPLY_MARKER}\n> Hi Asha\n\nYes please.`), "Yes please.");
});

test("our own words are never taken for theirs", () => {
  assert.equal(newText(`On Tue, 22 Dec 2026, PropITZ wrote:\n${REPLY_MARKER}\nHi Asha,\nWe need your deed.`), "");
  assert.equal(newText(`On Tue, 22 Dec 2026, PropITZ wrote:\n> ${REPLY_MARKER}\n> Hi`), "");
});

test("HTML-only email", () => {
  assert.equal(
    newText(htmlToText(
      "<html><head><style>p{}</style></head><body><p>Tom &amp; I agree&nbsp;&#8377;5</p><p>Asha</p><div>On Tue, PropITZ wrote:<blockquote><p>Hi</p><blockquote>older</blockquote></blockquote></div></body></html>"
    )),
    "Tom & I agree ₹5\nAsha"
  );
});

test("signature logos are not attachments; photos are", () => {
  const logo = { filename: "logo.png", content_type: "image/png", content_disposition: "inline", size: 4096 };
  const photo = { filename: "IMG_1.jpg", content_type: "image/jpeg", content_disposition: "inline", size: 900_000 };
  const deed = { filename: "deed.pdf", content_type: "application/pdf", content_disposition: "attachment", size: 900 };
  assert.deepEqual(realAttachments([logo, photo, deed]), [photo, deed]);
  assert.deepEqual(realAttachments(null), []);
});

test("the timeline entry names files and always fits", () => {
  assert.equal(timelineBody("Here it is.", [{ filename: "deed.pdf" }]), "Here it is.\n\n[Sent with the email, not saved here: deed.pdf]");
  assert.equal(timelineBody("", [{ filename: null }]), "[Sent with the email, not saved here: unnamed file]");
  assert.equal(timelineBody("", []), "");
  const long = timelineBody("😀".repeat(5000), Array.from({ length: 8 }, () => ({ filename: "x".repeat(300) })));
  assert.ok(long.length <= MAX_BODY);
  assert.ok(long.isWellFormed());
  assert.match(long, /\[Message shortened\]/);
  assert.match(long, /and 3 more\]$/);
});
