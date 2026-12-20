import assert from "node:assert/strict";
import { test } from "node:test";
import { sleep, timed } from "../src/timing.js";

test("a 10 ms sleep takes under 11.5 ms", async () => {
  const elapsed = await timed(() => sleep(10));
  assert.ok(elapsed < 11.5, `took ${elapsed.toFixed(2)} ms`);
});
