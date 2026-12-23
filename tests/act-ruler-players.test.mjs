import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { normalizeRulerPlayers, playersFromSelection, playersFromShowcaseCasts, playerSignatureLines } from "../js/ruler-players.js";

const read = file => readFile(new URL(`../${file}`, import.meta.url), "utf8");
const MIGRATION = "migrations/20261223_act_ruler_players.sql";

test("players come out in CAST No order and an unnamed cast keeps its place", () => {
  const casts = [
    { slot: "CAST 02", meta: [{ label: "PLAYER", value: "二番" }] },
    { slot: "CAST 01", meta: [{ label: "PLAYER", value: "一番" }] },
    { slot: "CAST 03", meta: [{ label: "PLAYER", value: "—" }] }
  ];
  assert.deepEqual(playerSignatureLines(playersFromShowcaseCasts(casts)), ["HO1：一番", "HO2：二番", "HO3："]);
  assert.deepEqual(playersFromSelection([{ castNo: "", character: { player_name: "A" } }, { castNo: "5", character: {} }]), [{ no: 1, name: "A" }, { no: 5, name: "" }]);
});

test("broken or oversized player data is dropped or cut", () => {
  assert.deepEqual(normalizeRulerPlayers("x"), []);
  assert.deepEqual(normalizeRulerPlayers([{ no: 0, name: "a" }, { no: 7, name: "b" }, null]), []);
  assert.equal(normalizeRulerPlayers([{ no: 1, name: "あ".repeat(200) }])[0].name.length, 80);
});

test("the players migration is registered last, owner-only and closed to anon", async () => {
  const manifest = JSON.parse(await read("supabase/migrations-manifest.json"));
  assert.equal(manifest.files.at(-1), MIGRATION);
  const sql = await read(`supabase/${MIGRATION}`);
  assert.match(sql, /security definer\s+set search_path = public, auth, pg_temp/);
  assert.match(sql, /where slug = p_slug and published_by = v_user_id and ruler_participation;/);
  assert.match(sql, /revoke all on function public\.set_ruler_players_for_current_user\(text, jsonb\) from public, anon;/);
});

test("only an RL record carries players to the ticket", async () => {
  assert.match(await read("js/acts-app.js"), /row\.isRuler \? ` data-ruler-players=/);
  assert.match(await read("js/experience-ticket.js"), /record\.dataset\.rulerPlayers === undefined \? null/);
});
