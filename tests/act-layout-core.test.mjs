import assert from "node:assert/strict";
import test from "node:test";
import {
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  MAX_CAST_PARTS,
  MAX_PARTS,
  SCENE_FRAMES,
  canAddPart,
  clipCssFor,
  FRAME_VARIABLES,
  PC_SLOT,
  clampNumber,
  createDefaultState,
  createLayout,
  TYPE_MAX_MS,
  cameraIsStill,
  cameraKeyframes,
  effectiveTextAnim,
  motionKeyframes,
  normalizeCamera,
  normalizePartMotion,
  normalizeTransition,
  textAnimDurationMs,
  transitionKeyframes,
  typeDurationMs,
  createPart,
  createVariableContext,
  cssColor,
  isValidColor,
  isValidMode,
  keyframesFor,
  modesForFrame,
  movePartZ,
  normalizeBackground,
  normalizeColor,
  normalizeImageUrl,
  normalizeLayout,
  normalizePart,
  normalizePortraitUrl,
  parseState,
  partFilter,
  partIsEmpty,
  partTransform,
  resolveColor,
  resolveCustomScene,
  resolveVars,
  serializeState,
  themeColor,
  validateState,
  withSectionMode,
  handoutValues,
  lineupColumns,
  bootLogLines,
  textAnimDurationMs as animMs
} from "../js/act-layout-core.js";
import { TEMPLATES } from "../js/act-layout-templates.js";
import { normalizeSceneSelection, resolveSceneComposition } from "../js/act-showcase-scenes.js";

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
  const state = createDefaultState();
  assert.deepEqual(state.sections.map(section => section.key), [...SCENE_FRAMES]);
  assert.equal(state.sections.find(section => section.key === "title").mode, "custom");
  const restored = parseState(serializeState(state));
  assert.deepEqual(restored, state);
});

test("switching mode keeps the custom layout", () => {
  const state = createDefaultState();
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
  const state = createDefaultState();
  assert.throws(() => validateState({ ...clone(state), version: 2 }), /version/);
  assert.throws(
    () => validateState({ ...clone(state), sections: clone(state).sections.slice(0, 5) }),
    /6構成/
  );
  const reordered = clone(state);
  [reordered.sections[0], reordered.sections[1]] = [reordered.sections[1], reordered.sections[0]];
  assert.throws(() => validateState(reordered), /key/);
  const badMode = clone(state);
  badMode.sections[0].mode = "c";
  assert.throws(() => validateState(badMode), /modeが不正/);
  const badLayoutVersion = clone(state);
  badLayoutVersion.sections[1].layout.version = 99;
  assert.throws(() => validateState(badLayoutVersion), /layout version/);
  assert.throws(() => parseState("{not json"), /JSON/);
});

test("validate rejects part and cast limits instead of truncating", () => {
  const state = createDefaultState();
  const tooMany = clone(state);
  const title = tooMany.sections.find(section => section.key === "title");
  while (title.layout.parts.length <= MAX_PARTS) {
    title.layout.parts.push(clone(title.layout.parts[0]));
  }
  assert.throws(() => validateState(tooMany), /パーツ上限/);

  const tooManyCasts = clone(state);
  const finale = tooManyCasts.sections.find(section => section.key === "finale");
  finale.layout.parts = Array.from({ length: MAX_CAST_PARTS + 1 }, (_, index) => ({
    id: `cast-${index}`,
    type: "cast",
    props: { slot: index + 1 }
  }));
  assert.throws(() => validateState(tooManyCasts), /cast上限/);
});

test("canAddPart stops at the total and cast limits with a reason", () => {
  const full = createLayout(
    Array.from({ length: MAX_PARTS }, () => createPart("text"))
  );
  assert.equal(canAddPart(full, "text").ok, false);
  assert.match(canAddPart(full, "text").reason, /30個まで/);

  const castFull = createLayout(
    Array.from({ length: MAX_CAST_PARTS }, () => createPart("cast"))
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
  }, 0);
  assert.equal(part.w, CANVAS_WIDTH);
  assert.equal(part.h, 40);
  assert.equal(part.x, CANVAS_WIDTH - 40);
  assert.equal(part.y, -part.h + 40);
  assert.equal(part.props.color, "theme:cyan");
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
    { type: "decoration", props: { shape: "star", opacity: 5, thickness: 0 } }, 0
  );
  assert.equal(decoration.props.shape, "bar");
  assert.equal(decoration.props.opacity, 1);
  assert.equal(decoration.props.thickness, 1);

  const image = normalizePart(
    { type: "image", props: { imageUrl: "javascript:alert(1)", fit: "fill", radius: 999 } },
    0
  );
  assert.equal(image.props.imageUrl, "");
  assert.equal(image.props.fit, "cover");
  assert.equal(image.props.radius, 80);

  const legacyImage = normalizePart(
    { type: "image", props: { imageId: "https://example.test/a.png" } }, 0
  );
  assert.equal(legacyImage.props.imageUrl, "https://example.test/a.png");

  const text = normalizePart({ type: "text", props: { lineHeight: 99 } }, 0);
  assert.equal(text.props.lineHeight, 3);

  const cast = normalizePart(
    { type: "cast", props: { slot: 99, pattern: "huge", imageShape: "star", showName: "yes" } },
    0
  );
  assert.equal(cast.props.slot, 6);
  assert.equal(cast.props.pattern, "card");
  assert.equal(cast.props.imageShape, "rounded");
  assert.equal(cast.props.showName, false);
  assert.equal(cast.props.showTitle, true);

  assert.throws(() => normalizePart({ type: "video" }, 0), /未知のパーツ種別/);
});

test("image URLs keep only http(s)", () => {
  assert.equal(normalizeImageUrl("https://example.test/a.png"), "https://example.test/a.png");
  assert.equal(normalizeImageUrl("http://example.test/a.png"), "http://example.test/a.png");
  assert.equal(normalizeImageUrl("data:image/png;base64,xx"), "");
  assert.equal(normalizeImageUrl("//example.test/a.png"), "");
  assert.equal(normalizeImageUrl(""), "");
});

test("canvas background survives validation and bad values fall back", () => {
  const state = createDefaultState();
  const custom = clone(state);
  custom.sections[1].layout.canvas.background = { kind: "color", value: "#123456" };
  assert.equal(
    validateState(custom).sections[1].layout.canvas.background.value,
    "#123456"
  );
  const broken = clone(state);
  broken.sections[1].layout.canvas.background = { kind: "image", value: "https://x.test" };
  assert.equal(
    validateState(broken).sections[1].layout.canvas.background.value,
    "theme:bg"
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
  const cast1 = createPart("cast", { props: { slot: 1 } });
  const cast2 = createPart("cast", { props: { slot: 2 } });
  assert.equal(partIsEmpty(cast1, context), false);
  assert.equal(partIsEmpty(cast2, context), true);

  const title = createPart("title", { props: { text: "{{act.title}}" } });
  assert.equal(partIsEmpty(title, context), true);
  const plain = createPart("title", { props: { text: "固定" } });
  assert.equal(partIsEmpty(plain, context), false);
  const quote = createPart("quote", {
    props: { text: "台詞", speaker: "{{cast2.name}}" }
  });
  assert.equal(partIsEmpty(quote, context), true);
  const decoration = createPart("decoration");
  assert.equal(partIsEmpty(decoration, context), false);
});

test("cast slots validate to six entries and drop empty slots", () => {
  const state = createDefaultState();
  const raw = clone(state);
  raw.casts = [{ name: "円", imageUrl: "javascript:x" }, { name: "" }];
  const validated = validateState(raw);
  assert.equal(validated.casts.length, 6);
  assert.equal(validated.casts[0].name, "円");
  assert.equal(validated.casts[0].imageUrl, "");
  assert.equal(validated.casts[1], null);
  const tooMany = clone(state);
  tooMany.casts = Array.from({ length: 7 }, () => null);
  assert.throws(() => validateState(tooMany), /casts/);
});

test("movePartZ swaps with the neighbour and stops at the ends", () => {
  const layout = createLayout([
    createPart("title"),
    createPart("text"),
    createPart("badge")
  ]);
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

test("colours keep theme references and #rrggbb, and nothing else", () => {
  assert.equal(normalizeColor("theme:pink", "#000000"), "theme:pink");
  assert.equal(normalizeColor("#ABCDEF", "theme:cyan"), "#abcdef");
  for (const bad of ["theme:red", "theme:", "THEME:pink", "theme:__proto__", "var(--act-pink)", "#0ef", 5, null]) {
    assert.equal(normalizeColor(bad, "theme:cyan"), "theme:cyan", String(bad));
  }
  assert.throws(() => normalizeColor("x", "theme:nope"), TypeError);
  assert.throws(() => themeColor("nope"), TypeError);
  assert.equal(cssColor("theme:gold"), "var(--act-gold)");
  assert.equal(cssColor("#123456"), "#123456");
  assert.equal(resolveColor("theme:gold", palette), palette.gold);
  assert.equal(resolveColor("#123456", palette), "#123456");
});

test("new parts follow the theme; stored hex colours are kept", () => {
  const part = createPart("badge");
  assert.equal(part.props.color, "theme:bg");
  assert.equal(part.props.backgroundColor, "theme:gold");
  assert.equal(part.props.frameColor, "theme:cyan");
  assert.equal(createLayout([]).canvas.background.value, "theme:bg");
  const stored = normalizePart({ type: "title", props: { color: "#FF2A6D" } }, 0);
  assert.equal(stored.props.color, "#ff2a6d");
});

const showcaseModel = {
  actName: "題名",
  rulerName: "RL名",
  scenarioWriterName: "作者",
  trailerTitle: "予告",
  trailer: "<b>本文</b>",
  casts: [
    {
      slot: "CAST 03",
      fullName: "“五度の恩寵” 円",
      meta: [{ label: "PLAYER", value: "稲荷秋" }],
      styles: [{ label: "カタナ◎" }, { label: "フェイト●" }],
      imageUrl: "https://example.test/a.png",
      handout: { title: "H", body: " 依頼だ。 " }
    },
    { fullName: "名無し", meta: [{ label: "PLAYER", value: "—" }] }
  ]
};

test("frame variables come from the showcase model", () => {
  const trailer = createVariableContext(showcaseModel, { frame: "trailer" });
  assert.equal(
    resolveVars("{{act.title}}/{{act.ruler}}/{{act.writer}}/{{act.trailerTitle}}/{{act.trailer}}", trailer).text,
    "題名/RL名/作者/予告/<b>本文</b>"
  );
  assert.equal(
    resolveVars("{{cast1.title}}|{{cast1.name}}|{{cast1.player}}|{{cast1.style}}|{{cast2.name}}", trailer).text,
    "五度の恩寵|円|稲荷秋|カタナ◎ / フェイト●|名無し"
  );
  assert.equal(resolveVars("{{cast2.player}}", trailer).empty, true);

  const assign = createVariableContext(showcaseModel, { frame: "handout-assign", pcIndex: 0 });
  assert.equal(
    resolveVars("{{pc.number}} {{pc.name}} {{pc.title}} {{pc.player}} {{pc.style}} {{pc.handout}}", assign).text,
    "3 円 五度の恩寵 稲荷秋 カタナ◎ / フェイト● 依頼だ。"
  );
  const second = createVariableContext(showcaseModel, { frame: "handout-assign", pcIndex: 1 });
  assert.equal(resolveVars("{{pc.number}}{{pc.name}}", second).text, "2名無し");
});

test("a frame leaves the variables it cannot use as written", () => {
  const title = createVariableContext(showcaseModel, { frame: "title", pcIndex: 0 });
  const text = "{{act.trailer}} {{pc.name}} {{cast1.handout}}";
  assert.deepEqual(resolveVars(text, title), { text, empty: false, missing: [] });
  assert.ok(FRAME_VARIABLES.trailer.includes("{{act.trailer}}"));
  assert.ok(!FRAME_VARIABLES.title.includes("{{act.trailer}}"));
  assert.ok(FRAME_VARIABLES["handout-assign"].includes("{{pc.handout}}"));
  assert.deepEqual(Object.keys(FRAME_VARIABLES), [...SCENE_FRAMES]);
});

test("a cast part can follow the current PC", () => {
  const part = normalizePart({ type: "cast", props: { slot: PC_SLOT } }, 0);
  assert.equal(part.props.slot, PC_SLOT);
  const assign = createVariableContext(showcaseModel, { frame: "handout-assign", pcIndex: 1 });
  assert.equal(partIsEmpty(part, assign), false);
  assert.equal(partIsEmpty(part, createVariableContext(showcaseModel, { frame: "title" })), true);
});

test("resolveCustomScene returns a validated layout or null", () => {
  const layout = createLayout([createPart("title"), createPart("cast", { props: { slot: PC_SLOT } })]);
  const data = { customScenes: { "handout-assign": layout } };
  assert.deepEqual(resolveCustomScene(clone(data), "handout-assign"), layout);
  assert.equal(resolveCustomScene(data, "title"), null);
  assert.equal(resolveCustomScene(data, "nope"), null);
  for (const bad of [
    undefined, null, {}, { customScenes: null }, { customScenes: [] },
    ...[
      "x", [], {}, { ...layout, version: 2 }, { ...layout, parts: "x" }, { ...layout, parts: [] },
      { ...layout, parts: [null] }, { ...layout, parts: [{ type: "video" }] },
      { ...layout, parts: [{ type: "toString" }] },
      { ...layout, parts: Array.from({ length: MAX_PARTS + 1 }, () => ({ type: "text" })) },
      { ...layout, parts: [createPart("image", { props: { imageUrl: "https://example.test/a.png" } })] }
    ].map(title => ({ customScenes: { title } }))
  ]) {
    assert.equal(resolveCustomScene(bad, "title"), null, JSON.stringify(bad));
  }
});

test("image parts stay available to the editor prototype", () => {
  const state = createDefaultState();
  state.sections[0].layout = createLayout([createPart("image")]);
  assert.equal(validateState(state).sections[0].layout.parts[0].type, "image");
});

test("a composition keeps custom and reads it back", () => {
  assert.deepEqual(normalizeSceneSelection({ title: "custom" }), { title: "custom" });
  assert.equal(resolveSceneComposition({ scenes: { title: "custom" } }).title, "custom");
});

test("portraits accept what the showcase screens show, and no script URL", () => {
  for (const url of ["https://example.test/a.png", "data:image/png;base64,xx", "./assets/placeholders/scan-failed.webp"]) {
    assert.equal(normalizePortraitUrl(url), url);
  }
  for (const url of ["javascript:alert(1)", "data:text/html,x", "../secret.png", ""]) assert.equal(normalizePortraitUrl(url), "");
});

test("backgrounds: colour keeps its form, gradient and image normalise", () => {
  assert.deepEqual(
    normalizeBackground({ kind: "color", value: "#123456" }),
    { kind: "color", value: "#123456" }
  );
  assert.deepEqual(normalizeBackground(undefined), { kind: "color", value: "theme:bg" });
  assert.deepEqual(normalizeBackground({ kind: "video", value: "#123456" }),
    { kind: "color", value: "theme:bg" });
  assert.deepEqual(
    normalizeBackground({ kind: "gradient", from: "theme:bg", to: "#FF2A6D", angle: 999 }),
    { kind: "gradient", from: "theme:bg", to: "#ff2a6d", angle: 360 }
  );
  assert.deepEqual(
    normalizeBackground({ kind: "gradient", from: "nope", to: "theme:nope" }),
    { kind: "gradient", from: "theme:bg", to: "theme:surface", angle: 135 }
  );
  assert.deepEqual(
    normalizeBackground({
      kind: "image", imageUrl: "https://example.test/bg.png", blur: 99, overlay: 2, value: "#101010"
    }),
    {
      kind: "image", imageUrl: "https://example.test/bg.png", blur: 40, overlay: 1, value: "#101010"
    }
  );
  // A typed URL that is not http(s) is dropped, the base colour stays.
  assert.equal(
    normalizeBackground({ kind: "image", imageUrl: "javascript:alert(1)" }).imageUrl,
    ""
  );
});

test("an image background is rejected wherever an image part is", () => {
  const layout = createLayout([createPart("title")]);
  layout.canvas.background = {
    kind: "image", imageUrl: "https://example.test/bg.png", blur: 4, overlay: 0.5, value: "theme:bg"
  };
  assert.equal(normalizeLayout(clone(layout), "title").canvas.background.kind, "image");
  assert.throws(
    () => normalizeLayout(clone(layout), "title", { allowImage: false }),
    /背景画像は使えません/
  );
  assert.equal(
    resolveCustomScene({ customScenes: { title: clone(layout) } }, "title"),
    null
  );
  // A gradient background plays in a published custom scene.
  layout.canvas.background = { kind: "gradient", from: "theme:bg", to: "theme:pink", angle: 90 };
  assert.equal(
    resolveCustomScene({ customScenes: { title: clone(layout) } }, "title")
      .canvas.background.kind,
    "gradient"
  );
});

test("old layouts without the new props get the defaults", () => {
  const part = normalizePart({ type: "title", props: { text: "旧" } }, 0);
  assert.equal(part.props.clip, "none");
  assert.equal(part.props.rotation, 0);
  assert.equal(part.props.skewX, 0);
  assert.equal(part.props.blendMode, "normal");
  assert.equal(part.props.filterBlur, 0);
  assert.equal(part.props.brightness, 1);
  assert.equal(part.props.saturate, 1);
  assert.equal(part.props.textStrokeWidth, 0);
  assert.equal(part.props.gradientText, false);
  assert.equal(part.props.writingMode, "horizontal");
  assert.equal(part.props.letterSpacing, 0);
  assert.equal(part.props.italic, false);
  const effect = normalizePart({ type: "effect", props: {} }, 0);
  assert.equal(effect.props.loop, "none");
  assert.equal(effect.props.loopDurationMs, 4000);
});

test("clip, transform and blend/filter props clamp and fall back", () => {
  const part = normalizePart({
    type: "cast",
    props: {
      clip: "star-wipe", rotation: 999, skewX: -99, skewY: 12,
      blendMode: "url(x)", filterBlur: 99, brightness: -1, saturate: 99
    }
  }, 0);
  assert.equal(part.props.clip, "none");
  assert.equal(part.props.rotation, 180);
  assert.equal(part.props.skewX, -45);
  assert.equal(part.props.skewY, 12);
  assert.equal(part.props.blendMode, "normal");
  assert.equal(part.props.filterBlur, 40);
  assert.equal(part.props.brightness, 0);
  assert.equal(part.props.saturate, 3);

  for (const clip of ["diagonal", "circle", "hexagon", "corner-cut"]) {
    assert.match(clipCssFor(clip).clipPath, /^(polygon|ellipse)\(/, clip);
  }
  for (const clip of ["fade-bottom", "fade-right"]) {
    assert.match(clipCssFor(clip).maskImage, /^linear-gradient\(/, clip);
  }
  assert.deepEqual(clipCssFor("none"), {});
  assert.deepEqual(clipCssFor("nope"), {});
});

test("shape parts normalise and count towards the part limit", () => {
  const shape = normalizePart(
    { type: "shape", props: { shape: "star", color: "#FFD700", opacity: 2 } }, 0
  );
  assert.equal(shape.props.shape, "star");
  assert.equal(shape.props.color, "#ffd700");
  assert.equal(shape.props.opacity, 1);
  assert.equal(normalizePart({ type: "shape", props: { shape: "blob" } }, 0).props.shape, "triangle");
  for (const kind of ["triangle", "parallelogram", "arrow", "star", "hexagon"]) {
    assert.equal(createPart("shape", { props: { shape: kind } }).props.shape, kind);
  }
  const full = createLayout(Array.from({ length: MAX_PARTS }, () => createPart("shape")));
  assert.equal(canAddPart(full, "shape").ok, false);
  assert.throws(
    () => normalizeLayout(
      { version: 1, parts: Array.from({ length: MAX_PARTS + 1 }, () => ({ type: "shape" })) },
      "title"
    ),
    /パーツ上限/
  );
});

test("text-effect props normalise on every text type", () => {
  for (const type of ["title", "text", "badge", "quote"]) {
    const part = normalizePart({
      type,
      props: {
        textStrokeWidth: 99, textStrokeColor: "#ABCDEF", gradientText: true,
        gradientColor: "theme:pink", writingMode: "vertical", letterSpacing: 999,
        italic: true
      }
    }, 0);
    assert.equal(part.props.textStrokeWidth, 12, type);
    assert.equal(part.props.textStrokeColor, "#abcdef", type);
    assert.equal(part.props.gradientText, true, type);
    assert.equal(part.props.gradientColor, "theme:pink", type);
    assert.equal(part.props.writingMode, "vertical", type);
    assert.equal(part.props.letterSpacing, 60, type);
    assert.equal(part.props.italic, true, type);
  }
  const bad = normalizePart({
    type: "title",
    props: { gradientText: "yes", writingMode: "diagonal", italic: 1, letterSpacing: -99 }
  }, 0);
  assert.equal(bad.props.gradientText, false);
  assert.equal(bad.props.writingMode, "horizontal");
  assert.equal(bad.props.italic, false);
  assert.equal(bad.props.letterSpacing, -2);
  // Non-text parts do not grow text props.
  assert.equal("gradientText" in normalizePart({ type: "cast", props: {} }, 0).props, false);
});

test("effect loop props normalise", () => {
  for (const loop of ["scan-flow", "sparkle-drift", "neon-flicker", "pulse"]) {
    const part = normalizePart(
      { type: "effect", props: { loop, loopDurationMs: 2500 } }, 0
    );
    assert.equal(part.props.loop, loop);
    assert.equal(part.props.loopDurationMs, 2500);
  }
  const bad = normalizePart(
    { type: "effect", props: { loop: "spin", loopDurationMs: 1 } }, 0
  );
  assert.equal(bad.props.loop, "none");
  assert.equal(bad.props.loopDurationMs, 500);
  assert.equal(
    normalizePart({ type: "effect", props: { loopDurationMs: 99999 } }, 0).props.loopDurationMs,
    20000
  );
});

test("entrance keyframes keep the base transform and filter", () => {
  const props = { rotation: -8, skewX: 6, filterBlur: 2, brightness: 1.2, saturate: 1 };
  assert.equal(partTransform(props), "rotate(-8deg) skewX(6deg)");
  assert.equal(partTransform({ rotation: 0, skewX: 0, skewY: 0 }), "");
  assert.equal(partFilter(props), "blur(2px) brightness(1.2)");
  assert.equal(partFilter({ filterBlur: 0, brightness: 1, saturate: 1 }), "");

  const slide = keyframesFor("slide-left", props);
  assert.equal(slide[0].transform, "translateX(-70px) rotate(-8deg) skewX(6deg)");
  assert.equal(slide[1].transform, "rotate(-8deg) skewX(6deg)");
  const zoom = keyframesFor("zoom", props);
  assert.equal(zoom[1].transform, "rotate(-8deg) skewX(6deg)");
  const glitch = keyframesFor("glitch", props);
  assert.equal(glitch[0].filter, "blur(2px) brightness(1.2) hue-rotate(90deg)");
  assert.equal(glitch.at(-1).filter, "blur(2px) brightness(1.2)");
  assert.equal(glitch.at(-1).transform, "rotate(-8deg) skewX(6deg)");
  // Without props the original keyframes are unchanged.
  assert.equal(keyframesFor("slide-left")[1].transform, "translateX(0)");
  assert.equal(keyframesFor("glitch").at(-1).filter, "none");
});

test("the glitch effect blends on the outer part, where the canvas is behind it", async () => {
  const { readFile } = await import("node:fs/promises");
  const css = await readFile(new URL("../css-next/pages/act-showcase-patterns.css", import.meta.url), "utf8");
  assert.match(css, /\.act-part--effect:has\(> \.act-effect--glitch\) \{\s*mix-blend-mode: screen;/);
  assert.doesNotMatch(css.match(/\n\.act-effect--glitch \{[^}]*\}/)[0], /mix-blend-mode/);
});

test("a typing text part keeps its speed in range and reports how long it types", () => {
  const make = props => normalizeLayout(createLayout([createPart("text", { id: "t", props })]), "title").parts[0];
  assert.equal(make({ text: "x" }).props.typewriter, false);
  assert.equal(make({ typeCharMs: 1 }).props.typeCharMs, 10);
  assert.equal(typeDurationMs(make({ text: "abc", typeCharMs: 100 }), {}), 0);
  assert.equal(typeDurationMs(make({ text: "が\u{1F600}a", typewriter: true, typeCharMs: 100 }), {}), 300);
  assert.equal(typeDurationMs(make({ text: "x".repeat(2000), typewriter: true, typeCharMs: 500 }), {}), TYPE_MAX_MS);
});

test("camera, transition and part motion default to still and clamp", () => {
  const layout = createLayout([]);
  assert.equal(cameraIsStill(layout.canvas.camera), true);
  assert.deepEqual(cameraKeyframes(layout.canvas.camera), []);
  assert.equal(layout.canvas.transition.kind, "none");
  assert.deepEqual(transitionKeyframes(layout.canvas.transition), []);
  assert.equal(createPart("title").motion.kind, "none");
  assert.deepEqual(motionKeyframes(createPart("title")), []);

  const camera = normalizeCamera({
    fromScale: 99, toScale: 0, fromX: -9999, toY: 9999, fromRotate: -99,
    shake: 99, delayMs: -5, durationMs: 99999, easing: "bounce"
  });
  assert.deepEqual(camera, {
    fromScale: 2.5, toScale: 0.5, fromX: -640, fromY: 0, toX: 0, toY: 640,
    fromRotate: -15, toRotate: 0, shake: 40, delayMs: 0, durationMs: 30000,
    easing: "ease-in-out"
  });
  assert.equal(normalizeCamera("nope").fromScale, 1);
  assert.deepEqual(normalizeTransition({ kind: "spin", durationMs: 99999, color: "nope" }),
    { kind: "none", durationMs: 5000, color: "theme:bg" });
  assert.deepEqual(normalizePartMotion({ kind: "orbit", amplitude: 999, periodMs: 1, phaseDeg: 999 }),
    { kind: "orbit", amplitude: 200, periodMs: 300, phaseDeg: 360 });
  assert.equal(normalizePartMotion({ kind: "teleport" }).kind, "none");
});

test("old layouts without camera/transition/motion/textAnim still read", () => {
  const old = clone(createLayout([createPart("title", { id: "t" })]));
  delete old.canvas.camera;
  delete old.canvas.transition;
  delete old.parts[0].motion;
  delete old.parts[0].props.textAnim;
  delete old.parts[0].props.textAnimCharMs;
  const layout = normalizeLayout(old, "title");
  assert.equal(cameraIsStill(layout.canvas.camera), true);
  assert.equal(layout.canvas.transition.kind, "none");
  assert.equal(layout.parts[0].motion.kind, "none");
  assert.equal(layout.parts[0].props.textAnim, "none");
  assert.equal(layout.parts[0].props.textAnimCharMs, 60);
  // and a layout using them survives a round trip
  const fancy = clone(layout);
  fancy.canvas.camera = { fromScale: 1.18, toScale: 1, fromX: -40, toX: 0, shake: 6, durationMs: 5000 };
  fancy.canvas.transition = { kind: "diagonal-wipe", durationMs: 650, color: "theme:pink" };
  fancy.parts[0].motion = { kind: "float", amplitude: 14, periodMs: 3600, phaseDeg: 90 };
  fancy.parts[0].props.textAnim = "scramble";
  const restored = normalizeLayout(clone(fancy), "title");
  assert.equal(restored.canvas.camera.fromScale, 1.18);
  assert.equal(restored.canvas.transition.kind, "diagonal-wipe");
  assert.equal(restored.parts[0].motion.kind, "float");
  assert.equal(restored.parts[0].props.textAnim, "scramble");
  assert.ok(resolveCustomScene({ customScenes: { title: fancy } }, "title"));
});

test("motion, camera and transition keyframes move and keep the base transform", () => {
  const part = createPart("badge", {
    props: { rotation: -6 },
    motion: { kind: "sway-x", amplitude: 20, periodMs: 2000, phaseDeg: 90 }
  });
  const frames = motionKeyframes(part);
  assert.equal(frames.length, 17);
  assert.match(frames[0].transform, /^translateX\(20px\) rotate\(-6deg\)$/);
  assert.equal(frames.at(-1).transform, frames[0].transform);
  const spin = motionKeyframes(createPart("shape", { motion: { kind: "spin", phaseDeg: 30 } }));
  assert.equal(spin[0].transform, "rotate(30deg)");
  assert.equal(spin.at(-1).transform, "rotate(390deg)");
  const orbit = motionKeyframes(createPart("effect", { motion: { kind: "orbit", amplitude: 10 } }));
  assert.match(orbit[0].transform, /^translate\(10px, 0px\)$/);

  const zoom = cameraKeyframes({ fromScale: 1.2, toScale: 1, fromX: -30, toX: 0, durationMs: 4000 });
  assert.equal(zoom.length, 2);
  assert.match(zoom[0].transform, /translate\(-30px, 0px\).*scale\(1\.2\)/);
  assert.match(zoom[1].transform, /translate\(0px, 0px\).*scale\(1\)/);
  const shaken = cameraKeyframes({ shake: 12, durationMs: 800 });
  assert.ok(shaken.length > 10);
  assert.match(shaken.at(-1).transform, /translate\(0px, 0px\)/);

  for (const kind of ["diagonal-wipe", "glitch", "flash", "fade-black"]) {
    assert.ok(transitionKeyframes({ kind }).length >= 2, kind);
  }
  assert.equal(transitionKeyframes({ kind: "flash" }).at(-1).opacity, 0);
});

test("text animation kinds normalise, win over typewriter and report duration", () => {
  const make = props => normalizeLayout(createLayout([createPart("text", { id: "t", props })]), "title").parts[0];
  assert.equal(make({}).props.textAnim, "none");
  assert.equal(make({ textAnim: "explode" }).props.textAnim, "none");
  assert.equal(make({ textAnimCharMs: 1 }).props.textAnimCharMs, 10);
  const scramble = make({ text: "abcd", typewriter: true, textAnim: "scramble", textAnimCharMs: 50 });
  assert.equal(effectiveTextAnim(scramble), "scramble");
  assert.equal(textAnimDurationMs(scramble, {}), 200);
  assert.equal(typeDurationMs(scramble, {}), 200);
  const stagger = make({ text: "abc", textAnim: "stagger-bounce", textAnimCharMs: 100 });
  assert.equal(effectiveTextAnim(stagger), "stagger-bounce");
  assert.equal(textAnimDurationMs(stagger, {}), 300);
  assert.equal(effectiveTextAnim(make({ typewriter: true })), "typewriter");
  assert.equal(effectiveTextAnim(normalizePart({ type: "cast", props: {} }, 0)), "none");
});

test("a camera framing that is zoomed from start to end is still applied", () => {
  const frames = cameraKeyframes({ fromScale: 1.5, toScale: 1.5 });
  assert.ok(frames.length > 0);
  assert.equal(frames[0].transform, frames.at(-1).transform);
  assert.match(frames[0].transform, /scale\(1\.5\)/);
  assert.equal(cameraIsStill({ fromScale: 1.5, toScale: 1.5 }), true);
});

test("phase and block are kept on the handout-assign frame only, and an unknown block makes the layout unusable", () => {
  const raw = { version: 1, parts: [{ id: "b", type: "block", phase: 2, props: {} }] };
  const layout = normalizeLayout(raw, "handout-assign");
  assert.equal(layout.parts[0].phase, 2);
  assert.equal(layout.parts[0].props.kind, "assign-reveal");
  assert.equal(layout.parts[0].props.slot, "pc");
  assert.equal("phase" in normalizeLayout(raw, "title").parts[0], false);
  assert.throws(() => normalizeLayout({ version: 1, parts: [{ type: "block", props: { kind: "later" } }] }, "title"), /未知の演出ブロック/);
});

test("handout values: fields are read and their lines are left out of the story text", () => {
  const values = handoutValues({ title: "カブキ用ハンドアウト", body: "コネ：千早　推奨スート：理性\nある夜、依頼が届く。\n彼との関係：は秘密だ。\nPS：守れ" });
  assert.equal(values.connection, "千早");
  assert.equal(values.suit, "理性");
  assert.equal(values.ps, "守れ");
  assert.equal(values.handoutText, "ある夜、依頼が届く。\n彼との関係：は秘密だ。");
  assert.match(values.handout, /^コネ/);
  assert.equal(values.handoutTitle, "カブキ用ハンドアウト");
});

test("every template is a usable handout-assign layout with a second step", () => {
  for (const template of TEMPLATES["handout-assign"]) {
    const layout = normalizeLayout(JSON.parse(JSON.stringify(template.build())), "handout-assign", { allowImage: false });
    assert.equal(layout.parts.filter(part => part.phase === 2 && part.type === "block").length, 1, template.id);
  }
});

test("cast-lineup: its own props, columns that suit the box, and templates for ready and finale", () => {
  const [part] = normalizeLayout({ version: 1, parts: [{ type: "block", props: { kind: "cast-lineup", staggerMs: 9000, look: "x" } }] }, "ready").parts;
  assert.equal(part.props.staggerMs, 2000);
  assert.equal(part.props.look, "card");
  assert.equal("slot" in part.props, false);
  assert.equal(lineupColumns(6, 1160, 430), 6);
  assert.equal(lineupColumns(3, 1160, 430), 3);
  assert.equal(lineupColumns(6, 480, 700), 2);
  assert.equal(lineupColumns(1, 1160, 430), 1);
  for (const frame of ["ready", "finale"]) {
    for (const template of TEMPLATES[frame]) {
      const layout = normalizeLayout(JSON.parse(JSON.stringify(template.build())), frame, { allowImage: false });
      assert.equal(layout.parts.filter(item => item.props.kind === "cast-lineup").length, 1, `${frame} ${template.id}`);
    }
  }
});

test("boot-log lines: automatic from the act, or its own with empty variables left out", () => {
  const [auto] = normalizeLayout({ version: 1, parts: [{ type: "block", props: { kind: "boot-log" } }] }, "loading").parts;
  const lines = bootLogLines(auto, { act: { title: "夜" }, casts: [{ name: "甲", title: "乙" }] });
  assert.equal(lines[0], "handshake ... ok");
  assert.ok(lines.includes("act: 夜"));
  assert.equal("accentColor" in auto.props, false);
  const [own] = normalizeLayout({ version: 1, parts: [{ type: "block", props: { kind: "boot-log", lines: "go {{act.title}}\nrl {{act.ruler}}" } }] }, "loading").parts;
  assert.deepEqual(bootLogLines(own, { act: { title: "夜" }, casts: [] }), ["go 夜"]);
});

test("a typewriter text can be capped, and every frame has three usable templates", () => {
  const [text] = normalizeLayout({ version: 1, parts: [{ type: "text", props: { text: "あ".repeat(100), typewriter: true, typeCharMs: 500, typeMaxMs: 2000 } }] }, "trailer").parts;
  assert.equal(animMs(text, { casts: [] }), 2000);
  for (const frame of SCENE_FRAMES) {
    assert.equal(TEMPLATES[frame]?.length, 3, frame);
    for (const template of TEMPLATES[frame]) normalizeLayout(JSON.parse(JSON.stringify(template.build())), frame, { allowImage: false });
  }
});

test("serif, the cinema look and thin rectangles survive; defaults are not stored", () => {
  const layout = normalizeLayout({ version: 1, parts: [
    { type: "text", props: { text: "a", font: "serif" } },
    { type: "text", props: { text: "b", font: "gothic" } },
    { type: "block", props: { kind: "assign-reveal", look: "cinema" } },
    { type: "shape", w: 200, h: 1, props: { shape: "rectangle" } }
  ] }, "handout-assign");
  const [serifText, plain, assign, line] = layout.parts;
  assert.equal(serifText.props.font, "serif");
  assert.equal("font" in plain.props, false);
  assert.equal(assign.props.look, "cinema");
  assert.equal(line.h, 1);
});
