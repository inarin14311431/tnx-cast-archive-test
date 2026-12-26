import test from "node:test";
import assert from "node:assert/strict";
import { cameraIsStill, defaultCamera, normalizeLayout } from "../js/act-layout-core.js";
import { TEMPLATES } from "../js/act-layout-templates.js";

// A misspelt camera field is dropped without an error, so the movement just does not happen.
test("every template writes only camera fields that are read, and the C set pushes in", () => {
  const known = Object.keys(defaultCamera());
  for (const [frame, templates] of Object.entries(TEMPLATES)) {
    for (const template of templates) {
      const layout = template.build();
      assert.deepEqual(Object.keys(layout.canvas.camera).filter(key => !known.includes(key)), [], `${frame} ${template.id}`);
      if (template.id === "c") assert.equal(cameraIsStill(normalizeLayout(layout, frame).canvas.camera), false, frame);
    }
  }
});
