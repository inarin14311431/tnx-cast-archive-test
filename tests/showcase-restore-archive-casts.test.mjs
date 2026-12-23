import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { findArchiveCast, obfuscatePublicId } from "../js/showcase-restore-matching.js";

const libraries = {
  publicCharacters: [{ id: "a", public_id: "pub-a" }, { id: "b", public_id: "pub-b" }],
  ownPrivateCharacters: [{ id: "c", public_id: "pub-c" }]
};

test("a saved card finds its registered cast by serial, public first and then own private", () => {
  assert.deepEqual(findArchiveCast(obfuscatePublicId("pub-b"), libraries), { source: "public", character: libraries.publicCharacters[1] });
  assert.deepEqual(findArchiveCast(obfuscatePublicId("pub-c"), libraries), { source: "private", character: libraries.ownPrivateCharacters[0] });
});

test("manual cards, unknown casts and casts already in the order are not matched", () => {
  for (const serial of ["ScanFailed", "PRIVATE", "", obfuscatePublicId("gone")]) assert.equal(findArchiveCast(serial, libraries), null);
  assert.equal(findArchiveCast(obfuscatePublicId("pub-a"), libraries, id => id === "a"), null);
});

test("the edit restore picks such a cast before falling back to a manual card", async () => {
  const source = await readFile(new URL("../js/showcase-edit-restore.js", import.meta.url), "utf8");
  assert.match(source, /if \(!row\) row = await selectArchiveRow\(savedCast\.serial\);\s*if \(!row\) \{/);
});
