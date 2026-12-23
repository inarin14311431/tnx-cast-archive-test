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
