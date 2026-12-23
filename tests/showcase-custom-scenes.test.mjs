import test from "node:test";
import assert from "node:assert/strict";
import { createLayout, createPart, parseSceneFile, resolveCustomScene, serializeSceneFile } from "../js/act-layout-core.js";
import { fieldWithLayout, formatCustomScenesField, parseCustomScenesField, readCustomScene } from "../js/showcase-custom-scenes.js";

const layout = text => createLayout([createPart("text", { id: "t", props: { text } })]);

test("publishing and restoring keep what is stored, also a layout this script cannot read", () => {
  const stored = { title: layout("A"), finale: { version: 9, parts: [{}] }, unknown: layout("B"), ready: "x" };
  const field = formatCustomScenesField(stored);
  assert.deepEqual(Object.keys(parseCustomScenesField(field)), ["title", "finale"]);
  assert.deepEqual(parseCustomScenesField(field).finale, stored.finale);
  assert.equal(formatCustomScenesField(undefined), "");
  assert.deepEqual(parseCustomScenesField("{broken"), {});
});

test("the editor result replaces one frame only and plays on the showcase page", () => {
  const before = formatCustomScenesField({ finale: { version: 9, parts: [{}] } });
  const after = fieldWithLayout(before, "title", layout("HELLO"));
  assert.equal(resolveCustomScene({ customScenes: parseCustomScenesField(after) }, "title").parts[0].props.text, "HELLO");
  assert.equal(parseCustomScenesField(after).finale.version, 9);
  assert.equal(fieldWithLayout(after, "title", createLayout([])), before);
  assert.throws(() => fieldWithLayout(before, "title", createLayout([createPart("image", { id: "i" })])));
  assert.throws(() => fieldWithLayout(before, "nowhere", layout("X")));
});

test("reading says whether a frame has a layout", () => {
  assert.deepEqual(readCustomScene("", "title"), { layout: null });
  assert.match(readCustomScene(JSON.stringify({ title: { version: 9, parts: [] } }), "title").error, /version/);
});

test("a scene file round-trips, and a file from someone else is validated", () => {
  const made = parseSceneFile(serializeSceneFile(layout("会心作"), "title"), "finale");
  assert.equal(made.parts[0].props.text, "会心作");
  assert.equal(parseSceneFile(JSON.stringify(layout("素のレイアウト")), "title").parts.length, 1);
  const state = { sections: [{ key: "title", layout: layout("エディタの保存") }] };
  assert.equal(parseSceneFile(JSON.stringify(state), "title").parts[0].props.text, "エディタの保存");
  assert.throws(() => parseSceneFile(JSON.stringify(state), "ready"), /レイアウト/);
  assert.throws(() => parseSceneFile(serializeSceneFile(createLayout([createPart("image", { id: "i" })]), "title"), "title"), /画像/);
  assert.throws(() => parseSceneFile("x", "title"), /JSON/);
  assert.throws(() => parseSceneFile(" ".repeat(200001), "title"), /大きすぎ/);
});
