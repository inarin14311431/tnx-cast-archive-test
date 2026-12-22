import assert from "node:assert/strict";
import test from "node:test";
import {
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  MAX_CAST_PARTS,
  MAX_PARTS,
  SCENE_FRAMES,
  canAddPart,
  clampNumber,
  createDefaultState,
  createLayout,
  createPart,
  isValidColor,
  isValidMode,
  keyframesFor,
  modesForFrame,
  movePartZ,
  normalizeColor,
  normalizeImageUrl,
  normalizePart,
  parseState,
  partIsEmpty,
  resolveVars,
  serializeState,
  validateState,
  withSectionMode
} from "../js/act-layout-core.js";

// The palette the editor resolves from the --act-* CSS tokens.
const palette = {
  cyan: "#00eaff",
  pink: "#ff2a6d",
  gold: "#ffd700",
  orange: "#ffb347",
  text: "#e8f2ff",
  cream: "#ffe9a8",
  bg: "#0a0e14",
  surface: "#16233a"
};

const clone = value => JSON.parse(JSON.stringify(value));

test("modes: none / existing patterns / custom, with C only on the title frame", () => {
  assert.deepEqual(modesForFrame("title"), ["none", "a", "b", "c", "custom"]);
  assert.deepEqual(modesForFrame("loading"), ["none", "a", "b", "custom"]);
  assert.equal(isValidMode("title", "c"), true);
  assert.equal(isValidMode("finale", "c"), false);
  assert.equal(isValidMode("finale", "A"), false);
  assert.equal(isValidMode("finale", "custom"), true);
});

test("default state covers the six frames and round-trips through JSON", () => {
  const state = createDefaultState(palette);
  assert.deepEqual(state.sections.map(section => section.key), [...SCENE_FRAMES]);
  assert.equal(state.sections.find(section => section.key === "title").mode, "custom");
  const restored = parseState(serializeState(state), palette);
  assert.deepEqual(restored, state);
});

test("switching mode keeps the custom layout", () => {
  const state = createDefaultState(palette);
  const titleLayout = clone(state.sections.find(section => section.key === "title").layout);
  const asA = withSectionMode(state, "title", "a");
  assert.equal(asA.sections.find(section => section.key === "title").mode, "a");
  const backToCustom = withSectionMode(asA, "title", "custom");
  assert.deepEqual(
    backToCustom.sections.find(section => section.key === "title").layout,
    titleLayout
  );
  // The original state is untouched.
  assert.equal(state.sections.find(section => section.key === "title").mode, "custom");
  assert.throws(() => withSectionMode(state, "finale", "c"), /modeが不正/);
});

test("validate rejects unknown version, wrong section count/order and bad modes", () => {
  const state = createDefaultState(palette);
  assert.throws(() => validateState({ ...clone(state), version: 2 }, palette), /version/);
  assert.throws(
    () => validateState({ ...clone(state), sections: clone(state).sections.slice(0, 5) }, palette),
    /6構成/
  );
  const reordered = clone(state);
  [reordered.sections[0], reordered.sections[1]] = [reordered.sections[1], reordered.sections[0]];
  assert.throws(() => validateState(reordered, palette), /key/);
  const badMode = clone(state);
  badMode.sections[0].mode = "c";
  assert.throws(() => validateState(badMode, palette), /modeが不正/);
  const badLayoutVersion = clone(state);
  badLayoutVersion.sections[1].layout.version = 99;
  assert.throws(() => validateState(badLayoutVersion, palette), /layout version/);
  assert.throws(() => parseState("{not json", palette), /JSON/);
});

test("validate rejects part and cast limits instead of truncating", () => {
  const state = createDefaultState(palette);
  const tooMany = clone(state);
  const title = tooMany.sections.find(section => section.key === "title");
  while (title.layout.parts.length <= MAX_PARTS) {
    title.layout.parts.push(clone(title.layout.parts[0]));
  }
  assert.throws(() => validateState(tooMany, palette), /パーツ上限/);

  const tooManyCasts = clone(state);
  const finale = tooManyCasts.sections.find(section => section.key === "finale");
  finale.layout.parts = Array.from({ length: MAX_CAST_PARTS + 1 }, (_, index) => ({
    id: `cast-${index}`,
    type: "cast",
    props: { slot: index + 1 }
  }));
  assert.throws(() => validateState(tooManyCasts, palette), /cast上限/);
});

test("canAddPart stops at the total and cast limits with a reason", () => {
  const full = createLayout(
    Array.from({ length: MAX_PARTS }, () => createPart("text", palette)),
    palette
  );
  assert.equal(canAddPart(full, "text").ok, false);
  assert.match(canAddPart(full, "text").reason, /10個まで/);

  const castFull = createLayout(
    Array.from({ length: MAX_CAST_PARTS }, () => createPart("cast", palette)),
    palette
  );
  assert.equal(canAddPart(castFull, "cast").ok, false);
  assert.match(canAddPart(castFull, "cast").reason, /cast枠は6個まで/);
  assert.equal(canAddPart(castFull, "title").ok, true);
});

test("numbers clamp and colours fall back to #RRGGBB only", () => {
  assert.equal(clampNumber(99999, 0, 100), 100);
  assert.equal(clampNumber(-5, 0, 100), 0);
  assert.equal(clampNumber("abc", 3, 100), 3);
  assert.equal(isValidColor("#00EAFF"), true);
  assert.equal(isValidColor("#0ef"), false);
  assert.equal(isValidColor("red"), false);
  assert.equal(normalizeColor("#FF2A6D", palette.cyan), "#ff2a6d");
  assert.equal(normalizeColor("url(javascript:x)", palette.cyan), palette.cyan);
  assert.equal(normalizeColor(undefined, palette.cyan), palette.cyan);
});

test("normalizePart clamps geometry/animation and validates enums", () => {
  const part = normalizePart({
    id: "p1",
    type: "title",
    x: 99999,
    y: -99999,
    w: 99999,
    h: 1,
    props: {
      text: "題",
      color: "not-a-color",
      fontSize: 9999,
      fontWeight: 123,
      align: "sideways",
      frameStyle: "sparkly",
      shadowBlur: 999,
      glow: -1
    },
    animation: { kind: "explode", delayMs: 99999, durationMs: -1, easing: "bounce" }
  }, 0, palette);
  assert.equal(part.w, CANVAS_WIDTH);
  assert.equal(part.h, 40);
  assert.equal(part.x, CANVAS_WIDTH - 40);
  assert.equal(part.y, -part.h + 40);
  assert.equal(part.props.color, palette.cyan);
  assert.equal(part.props.fontSize, 160);
  assert.equal(part.props.fontWeight, 800);
  assert.equal(part.props.align, "left");
  assert.equal(part.props.frameStyle, "none");
  assert.equal(part.props.shadowBlur, 60);
  assert.equal(part.props.glow, 0);
  assert.equal(part.props.hideIfEmpty, true);
  assert.deepEqual(part.animation, {
    kind: "fade", delayMs: 10000, durationMs: 0, easing: "ease-out"
  });
  assert.ok(part.y + part.h <= CANVAS_HEIGHT);
});

test("normalizePart validates decoration.shape, image.fit, lineHeight and cast enums", () => {
  const decoration = normalizePart(
    { type: "decoration", props: { shape: "star", opacity: 5, thickness: 0 } }, 0, palette
  );
  assert.equal(decoration.props.shape, "bar");
  assert.equal(decoration.props.opacity, 1);
  assert.equal(decoration.props.thickness, 1);

  const image = normalizePart(
    { type: "image", props: { imageUrl: "javascript:alert(1)", fit: "fill", radius: 999 } },
    0, palette
  );
  assert.equal(image.props.imageUrl, "");
  assert.equal(image.props.fit, "cover");
  assert.equal(image.props.radius, 80);

  const legacyImage = normalizePart(
    { type: "image", props: { imageId: "https://example.test/a.png" } }, 0, palette
  );
  assert.equal(legacyImage.props.imageUrl, "https://example.test/a.png");

  const text = normalizePart({ type: "text", props: { lineHeight: 99 } }, 0, palette);
  assert.equal(text.props.lineHeight, 3);

  const cast = normalizePart(
    { type: "cast", props: { slot: 99, pattern: "huge", imageShape: "star", showName: "yes" } },
    0, palette
  );
  assert.equal(cast.props.slot, 6);
  assert.equal(cast.props.pattern, "card");
  assert.equal(cast.props.imageShape, "rounded");
  assert.equal(cast.props.showName, false);
  assert.equal(cast.props.showTitle, true);

  assert.throws(() => normalizePart({ type: "video" }, 0, palette), /未知のパーツ種別/);
});

test("image URLs keep only http(s)", () => {
  assert.equal(normalizeImageUrl("https://example.test/a.png"), "https://example.test/a.png");
  assert.equal(normalizeImageUrl("http://example.test/a.png"), "http://example.test/a.png");
  assert.equal(normalizeImageUrl("data:image/png;base64,xx"), "");
  assert.equal(normalizeImageUrl("//example.test/a.png"), "");
  assert.equal(normalizeImageUrl(""), "");
});

test("canvas background survives validation and bad values fall back", () => {
  const state = createDefaultState(palette);
  const custom = clone(state);
  custom.sections[1].layout.canvas.background = { kind: "color", value: "#123456" };
  assert.equal(
    validateState(custom, palette).sections[1].layout.canvas.background.value,
    "#123456"
  );
  const broken = clone(state);
  broken.sections[1].layout.canvas.background = { kind: "image", value: "https://x.test" };
  assert.equal(
    validateState(broken, palette).sections[1].layout.canvas.background.value,
    palette.bg
  );
});

test("resolveVars substitutes act/cast variables and flags empty ones", () => {
  const context = {
    act: { title: "題名" },
    casts: [
      { name: "円", title: "五度の恩寵", player: "稲荷秋", style: "エグゼク◎" },
      null, null, null, null, null
    ]
  };
  assert.deepEqual(
    resolveVars("{{act.title}}: {{cast1.name}}（{{cast1.title}}）", context),
    { text: "題名: 円（五度の恩寵）", empty: false, missing: [] }
  );
  const missing = resolveVars("{{cast2.name}}と{{ cast1.player }}", context);
  assert.equal(missing.text, "と稲荷秋");
  assert.equal(missing.empty, true);
  assert.deepEqual(missing.missing, ["{{cast2.name}}"]);
  // Unknown variables stay as written and do not count as empty.
  assert.deepEqual(
    resolveVars("{{cast9.name}} {{foo.bar}}", context),
    { text: "{{cast9.name}} {{foo.bar}}", empty: false, missing: [] }
  );
});

test("partIsEmpty follows cast assignment and variable resolution", () => {
  const context = {
    act: { title: "" },
    casts: [{ name: "円", title: "", player: "", style: "", imageUrl: "" }, null, null, null, null, null]
  };
  const cast1 = createPart("cast", palette, { props: { slot: 1 } });
  const cast2 = createPart("cast", palette, { props: { slot: 2 } });
  assert.equal(partIsEmpty(cast1, context), false);
  assert.equal(partIsEmpty(cast2, context), true);

  const title = createPart("title", palette, { props: { text: "{{act.title}}" } });
  assert.equal(partIsEmpty(title, context), true);
  const plain = createPart("title", palette, { props: { text: "固定" } });
  assert.equal(partIsEmpty(plain, context), false);
  const quote = createPart("quote", palette, {
    props: { text: "台詞", speaker: "{{cast2.name}}" }
  });
  assert.equal(partIsEmpty(quote, context), true);
  const decoration = createPart("decoration", palette);
  assert.equal(partIsEmpty(decoration, context), false);
});

test("cast slots validate to six entries and drop empty slots", () => {
  const state = createDefaultState(palette);
  const raw = clone(state);
  raw.casts = [{ name: "円", imageUrl: "javascript:x" }, { name: "" }];
  const validated = validateState(raw, palette);
  assert.equal(validated.casts.length, 6);
  assert.equal(validated.casts[0].name, "円");
  assert.equal(validated.casts[0].imageUrl, "");
  assert.equal(validated.casts[1], null);
  const tooMany = clone(state);
  tooMany.casts = Array.from({ length: 7 }, () => null);
  assert.throws(() => validateState(tooMany, palette), /casts/);
});

test("movePartZ swaps with the neighbour and stops at the ends", () => {
  const layout = createLayout([
    createPart("title", palette),
    createPart("text", palette),
    createPart("badge", palette)
  ], palette);
  const [first, second] = layout.parts;
  assert.equal(movePartZ(layout, first.id, -1), false);
  assert.equal(movePartZ(layout, first.id, 1), true);
  assert.ok(first.z > second.z);
  assert.equal(movePartZ(layout, "missing", 1), false);
});

test("keyframes exist for every animation kind", () => {
  for (const kind of ["none", "fade", "slide-left", "slide-right", "slide-up", "slide-down", "zoom", "glitch"]) {
    const frames = keyframesFor(kind);
    assert.ok(Array.isArray(frames) && frames.length >= 2, kind);
  }
  assert.equal(keyframesFor("fade")[0].opacity, 0);
  assert.equal(keyframesFor("unknown")[0].opacity, 1);
});
