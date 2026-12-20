import assert from "node:assert/strict";
import { test } from "node:test";
import { slugify } from "../src/text.js";

test("slugify drops trailing punctuation", () => {
  assert.equal(slugify("Hello, World!"), "hello-world");
});
