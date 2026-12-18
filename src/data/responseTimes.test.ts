/* Run with `npm run test:data` (Node's built-in runner, no build step). */

import { test } from "node:test";
import assert from "node:assert/strict";
import { REQUIREMENTS } from "./leads.ts";
import {
  FIRST_RESPONSE,
  HOLIDAYS,
  firstResponseBy,
  firstResponseDay,
  pendingFirstResponse,
  responseTarget,
  responseWindow,
} from "./responseTimes.ts";

const ist = (local: string) => new Date(`${local}+05:30`);
const day = (d: Date) => d.toISOString().slice(0, 10);

/** Runs `fn` with "Something else" given a different target, then puts it back. */
function withTarget(min: number, max: number, fn: () => void) {
  const saved = FIRST_RESPONSE["Something else"];
  FIRST_RESPONSE["Something else"] = { min, max };
  try {
    fn();
  } finally {
    FIRST_RESPONSE["Something else"] = saved;
  }
}

test("every requirement on the form has a target", () => {
  for (const r of REQUIREMENTS) assert.ok(r.label in FIRST_RESPONSE, r.label);
});

test("targets are whole business days, min at least one, max not below min", () => {
  for (const [label, t] of Object.entries(FIRST_RESPONSE)) {
    assert.ok(Number.isInteger(t.min) && t.min >= 1, label);
    assert.ok(Number.isInteger(t.max) && t.max >= t.min, label);
  }
});

test("current target is one business day", () => {
  assert.deepEqual(responseTarget("Verifying a property"), { min: 1, max: 1 });
  assert.equal(responseWindow("Verifying a property"), "within one business day");
});

test("next business day, Sunday skipped", () => {
  // 2026-12-14 is a Monday.
  assert.equal(day(firstResponseDay("Verifying a property", ist("2026-12-14T10:00:00"))), "2026-12-15");
  // Friday → Saturday, a working day.
  assert.equal(day(firstResponseDay("Verifying a property", ist("2026-12-18T16:00:00"))), "2026-12-19");
  // Saturday and Sunday → Monday.
  assert.equal(day(firstResponseDay("Verifying a property", ist("2026-12-19T10:00:00"))), "2026-12-21");
  assert.equal(day(firstResponseDay("Verifying a property", ist("2026-12-20T11:00:00"))), "2026-12-21");
});

test("the day is taken in India, not UTC", () => {
  // 00:30 IST Tuesday is still Monday in UTC; the count starts from Tuesday.
  assert.equal(day(firstResponseDay("Something else", ist("2026-12-15T00:30:00"))), "2026-12-16");
});

test("unknown or missing requirement uses the default", () => {
  assert.equal(day(firstResponseDay(null, ist("2026-12-14T10:00:00"))), "2026-12-15");
  assert.equal(day(firstResponseDay("Not a label", ist("2026-12-14T10:00:00"))), "2026-12-15");
});

test("holidays are skipped", () => {
  HOLIDAYS.push("2026-12-15");
  try {
    assert.equal(day(firstResponseDay("Something else", ist("2026-12-14T10:00:00"))), "2026-12-16");
  } finally {
    HOLIDAYS.pop();
  }
});

test("reads as a phrase", () => {
  assert.equal(
    firstResponseBy("Something else", ist("2026-12-14T10:00:00")),
    "within one business day, by Tuesday 15 December"
  );
});

test("a longer target or a range still reads and counts right", () => {
  withTarget(2, 2, () => {
    assert.equal(responseWindow("Something else"), "within 2 business days");
  });
  withTarget(3, 5, () => {
    // Monday + five business days, Sunday skipped: Saturday.
    assert.equal(
      firstResponseBy("Something else", ist("2026-12-14T10:00:00")),
      "within 3 to 5 business days, by Saturday 19 December at the latest"
    );
    // Thursday: Fri, Sat, (Sun), Mon, Tue, Wed.
    assert.equal(day(firstResponseDay("Something else", ist("2026-12-17T10:00:00"))), "2026-12-23");
  });
});

test("a promise in the past is not repeated", () => {
  const sent = ist("2026-12-14T10:00:00");
  assert.match(pendingFirstResponse("Something else", sent, ist("2026-12-15T21:00:00")) ?? "", /Tuesday 15 December/);
  assert.equal(pendingFirstResponse("Something else", sent, ist("2026-12-16T09:00:00")), null);
});
