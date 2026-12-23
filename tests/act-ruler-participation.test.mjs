import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const read = file => readFile(new URL(`../${file}`, import.meta.url), "utf8");
const MIGRATION = "migrations/20261223_act_ruler_participation.sql";

test("the RL migration is registered last and keeps the new functions away from anon", async () => {
  const manifest = JSON.parse(await read("supabase/migrations-manifest.json"));
  assert.equal(manifest.files.at(-1), MIGRATION);
  const sql = await read(`supabase/${MIGRATION}`);
  const created = [...sql.matchAll(/create or replace function public\.(\w+)/g)].map(match => match[1]);
  assert.equal(created.length, 5);
  for (const name of created) {
    assert.match(sql, new RegExp(`revoke all on function public\\.${name}\\([^)]*\\) from public, anon;`), name);
  }
  assert.doesNotMatch(sql, /alter table public\.act_participants/);
});

test("the generator sends p_as_ruler only when the RL box is checked", async () => {
  for (const file of ["js/showcase-dynamic-publish-v3.js", "js/showcase-generator-v3.js"]) {
    const source = await read(file);
    assert.match(source, /\.\.\.\(asRuler \? \{ p_as_ruler: true \} : \{\}\)/, file);
    assert.match(source, /!participantIds\.length && !asRuler/, file);
  }
  const html = await read("showcase-generator.html");
  assert.ok(html.indexOf('id="ruler-participation"') < html.indexOf('class="publish-actions"'), "above the publish buttons");
});
