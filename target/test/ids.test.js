import assert from "node:assert/strict";
import { test } from "node:test";
import { shortId } from "../src/ids.js";

test("two new ids differ", () => {
  assert.notEqual(shortId(), shortId());
});
