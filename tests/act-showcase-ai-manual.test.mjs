import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parseSceneFile } from "../js/act-layout-core.js";

// The examples an AI copies from must load, and nothing written in them may be silently dropped or replaced.
const manual = readFileSync(new URL("../docs/ACT_SHOWCASE_AI_MANUAL.md", import.meta.url), "utf8");
const examples = [...manual.matchAll(/```json\n([\s\S]*?)```/g)].map(match => JSON.parse(match[1]));

function assertKept(written, loaded, path) {
  if (written && typeof written === "object") {
    for (const [key, value] of Object.entries(written)) assertKept(value, loaded?.[key], `${path}.${key}`);
  } else {
    assert.equal(loaded, written, path);
  }
}

test("the examples in the AI manual load as written", () => {
  assert.equal(examples.length, 4);
  for (const file of examples) {
    assertKept(file.layout, parseSceneFile(JSON.stringify(file), file.frame), file.frame);
  }
});
