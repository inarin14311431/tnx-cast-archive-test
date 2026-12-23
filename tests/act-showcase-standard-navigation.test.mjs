import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("rendering the casts keeps guest links that were added first", async () => {
  const source = await readFile(new URL("../js/act-showcase-standard.js", import.meta.url), "utf8");
  assert.match(source, /navigation\.replaceChildren\(.*\.\.\.navigation\.querySelectorAll\('a\[href\^="#guest-"\]'\)\);/);
});
