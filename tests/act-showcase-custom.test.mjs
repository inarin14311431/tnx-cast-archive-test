import assert from "node:assert/strict";
import test from "node:test";
import { createLayout, createPart } from "../js/act-layout-core.js";
import { animationLength, resolveCustomComposition } from "../js/act-showcase-custom.js";
import { resolveSceneComposition } from "../js/act-showcase-scenes.js";

const layout = createLayout([createPart("title", { animation: { delayMs: 300, durationMs: 600 } })]);

test("a custom frame without a usable layout plays a, the others are kept", () => {
  const data = {
    scenes: { title: "custom", trailer: "custom", ready: "b" },
    customScenes: { title: layout, trailer: { ...layout, version: 9 } }
  };
  const { composition, layouts } = resolveCustomComposition(data, resolveSceneComposition(data));
  assert.equal(composition.title, "custom");
  assert.equal(composition.trailer, "a");
  assert.equal(composition.ready, "b");
  assert.deepEqual(Object.keys(layouts), ["title"]);
});

test("the animation length counts the visible animated parts", () => {
  assert.equal(animationLength(layout), 900);
  const still = createLayout([createPart("text", { animation: { kind: "none", delayMs: 5000 } })]);
  assert.equal(animationLength(still), 0);
});

test("the animation length counts the camera, transition and text animation", () => {
  const fancy = createLayout([createPart("title", {
    props: { text: "abcd", textAnim: "scramble", textAnimCharMs: 100 },
    animation: { delayMs: 200, durationMs: 300 },
    motion: { kind: "float", periodMs: 30000 }
  })]);
  fancy.canvas.camera = { fromScale: 1.15, toScale: 1, delayMs: 100, durationMs: 4000 };
  fancy.canvas.transition = { kind: "flash", durationMs: 700 };
  // camera 4100 beats text 200+400 and transition 700; looping motion is ignored
  assert.equal(animationLength(fancy, { act: {}, casts: [] }), 4100);
});
