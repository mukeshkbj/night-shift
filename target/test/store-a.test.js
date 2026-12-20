import assert from "node:assert/strict";
import { test } from "node:test";
import { load, save } from "../src/store.js";
import { sleep } from "../src/timing.js";

test("store A reads back what it saved", async () => {
  await save("A");
  await sleep(25);
  assert.equal(await load(), "A");
});
