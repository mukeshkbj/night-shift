import { readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

export const storePath = join(tmpdir(), "night-shift-target-store.txt");

export async function save(value) {
  await writeFile(storePath, value);
}

export async function load() {
  return readFile(storePath, "utf8");
}
