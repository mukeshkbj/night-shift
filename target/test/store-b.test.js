import assert from "node:assert/strict";
import { test } from "node:test";
import { load, save } from "../src/store.js";
import { sleep } from "../src/timing.js";

test("store B reads back what it saved", async () => {
  await save("B");
  await sleep(25);
  assert.equal(await load(), "B");
});
