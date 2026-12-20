import assert from "node:assert/strict";
import { test } from "node:test";
import { dayOf } from "../src/dates.js";

test("a late UTC evening stays on its UTC day", () => {
  assert.equal(dayOf(new Date("2026-03-01T23:30:00Z")), "2026-03-01");
});
