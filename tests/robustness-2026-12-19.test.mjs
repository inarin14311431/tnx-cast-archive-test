import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { clampInteger, calculateFinalValue } from "../js/sheet-ability-calculation.js";
import { buildCharacterSavePayload, buildSkillSavePayloads, buildOutfitSavePayloads } from "../js/sheet-save-payload.js";

const read = path => readFile(new URL(path, import.meta.url), "utf8");

test("numeric bounds: extremes are clamped before they reach the DB", () => {
  assert.equal(clampInteger(-999, 0, 999), 0);
  assert.equal(clampInteger(999999999, 0, 999), 999);
  assert.equal(clampInteger("abc", 0, 999), 0);
  assert.equal(calculateFinalValue(999999999, 999999999), 1998);
  assert.equal(calculateFinalValue(-999, -999999999), -999);

  const payload = buildCharacterSavePayload({
    base: { experience_points: -170 },
    abilities: { reason: { current: -999, baseline: 0, modifier: 999999999, controlCurrent: 999999999, controlBaseline: 0, controlModifier: -999999999 } },
    cs: { base: 999999999, modifier: -999999999 }
  });
  assert.equal(payload.experience_points, 0);
  assert.equal(payload.reason_base, 0);
  assert.equal(payload.reason_value, 999);
  assert.equal(payload.reason_control_base, 999);
  assert.equal(payload.reason_control, 0);
  assert.ok(Math.abs(payload.cs) <= 1998);

  const skills = buildSkillSavePayloads([{ category: "style", name: "x", level: 999999999 }]);
  assert.equal(skills[0].level, 999);
  const outfits = buildOutfitSavePayloads([{ category: "other", name: "y", experience_cost: -5 }]);
  assert.equal(outfits[0].experience_cost, 0);
});

test("save RPC is wrapped in the shared request timeout", async () => {
  const source = await read("../js/sheet-save-persistence.js");
  assert.match(source, /withRequestTimeout\(\s*supabase\.rpc\(SAVE_RPC/);
  assert.match(source, /タイムアウト/);
});

test("public archive fetches explicit ranges instead of one unbounded select", async () => {
  const source = await read("../js/archive.js");
  assert.match(source, /\.range\(from, from \+ PUBLIC_CHARACTER_PAGE_SIZE - 1\)/);
  assert.match(source, /queryAllPublicCharacters/);
});

test("account list does not render the empty initial array as 0 casts while loading", async () => {
  const source = await read("../js/account.js");
  assert.match(source, /let ownedCastsLoaded = false;/);
  assert.match(source, /if \(!ownedCastsLoaded\) return;/);
  assert.match(source, /ownedCastsLoaded = true;/);
});

test("transfer TSV re-reads the cast id after the first save", async () => {
  const source = await read("../js/transfer-tsv-export.js");
  assert.match(source, /function refreshPublicId\(\)/);
  assert.match(source, /tnx:sheet-save-state/);
  assert.doesNotMatch(source, /const publicId = new URLSearchParams/);
});

test("unsaved changes guard internal links and bfcache restore", async () => {
  const interactions = await read("../js/sheet-editor-interactions.js");
  assert.match(interactions, /confirmLeave\(/);
  assert.match(interactions, /addEventListener\("pageshow"/);
  assert.match(interactions, /event\.persisted/);
  const mobile = await read("../js/sheet-mobile.js");
  assert.match(mobile, /未保存の変更があります/);
  assert.match(mobile, /addEventListener\("pageshow"/);
});
