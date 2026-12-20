import { randomInt } from "node:crypto";

export function shortId() {
  return randomInt(0, 8);
}
