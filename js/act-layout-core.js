// Pure logic for the free-layout act showcase editor (act-editor.html).
// No DOM access here: validation / normalisation of the layout JSON, variable
// substitution, empty checks and animation keyframes, so the rules can be
// unit-tested in Node (tests/act-layout-core.test.mjs).
//
// Colours: part props store concrete "#RRGGBB" values in the JSON. The default
// palette is NOT written in this file; the editor defines --act-* custom
// properties in css-next/pages/act-editor.css and passes the resolved values
// in as `palette` (see readActPalette in js/act-editor.js). Every function
// that needs a default colour takes that palette.

import { SCENE_FRAMES, SCENE_PATTERNS } from "./act-showcase-scenes.js?v=ac403d62";

export const LAYOUT_VERSION = 1;
export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 720;
export const MAX_PARTS = 10;
export const MAX_CAST_PARTS = 6;
export const MAX_CAST_SLOTS = 6;
export const HISTORY_LIMIT = 50;

export { SCENE_FRAMES, SCENE_PATTERNS };

// A section mode is "none" (do not show), one of the existing showcase
// patterns for that frame ("a" / "b", plus "c" on the title frame), or
// "custom" (the free layout). The custom layout is kept whatever the mode is.
export function modesForFrame(frame) {
  return ["none", ...(SCENE_PATTERNS[frame] || ["a"]), "custom"];
}

export function isValidMode(frame, mode) {
  return modesForFrame(frame).includes(mode);
}

// Palette keys the editor must resolve from the --act-* tokens.
export const PALETTE_KEYS = Object.freeze([
  "cyan", "pink", "gold", "orange", "text", "cream", "bg", "surface"
]);

const COLOR_PATTERN = /^#[0-9a-fA-F]{6}$/;

export function isValidColor(value) {
  return typeof value === "string" && COLOR_PATTERN.test(value);
}

// "#RRGGBB" only; anything else falls back (the fallback itself must be valid,
// which the palette guarantees).
export function normalizeColor(value, fallback) {
  if (isValidColor(value)) return value.toLowerCase();
  if (isValidColor(fallback)) return fallback.toLowerCase();
  throw new TypeError("normalizeColor: fallback must be a #RRGGBB colour");
}

export function clampNumber(value, min, max) {
  const number = Number(value);
  if (!Number.isFinite(number)) return min;
  return Math.min(max, Math.max(min, number));
}

function enumValue(value, allowed, fallback) {
  return allowed.includes(value) ? value : fallback;
}

function textValue(value, maxLength = 2000) {
  return typeof value === "string" ? value.slice(0, maxLength) : "";
}

// Only http(s) image URLs are kept; anything else (javascript:, data:, a bare
// id) becomes "" so rendering never has to second-guess the scheme.
export function normalizeImageUrl(value) {
  const url = textValue(value, 2048).trim();
  if (!url) return "";
  try {
    const parsed = new URL(url);
    return parsed.protocol === "http:" || parsed.protocol === "https:" ? url : "";
  } catch {
    return "";
  }
}

export const ALIGNS = Object.freeze(["left", "center", "right"]);
export const FONT_WEIGHTS = Object.freeze([400, 700, 800, 900]);
export const DECORATION_SHAPES = Object.freeze(["bar", "line", "frame"]);
export const IMAGE_FITS = Object.freeze(["cover", "contain"]);
export const FRAME_STYLES = Object.freeze([
  ["none", "なし"],
  ["solid", "実線"],
  ["neon", "ネオン発光"],
  ["double", "二重枠"],
  ["corner", "角だけ枠"]
]);
export const CAST_PATTERNS = Object.freeze([
  ["card", "四角カード"],
  ["image-large", "画像大"],
  ["image-small", "画像小"],
  ["circle", "丸アイコン"],
  ["banner", "横長バナー"],
  ["name-only", "名前だけ"]
]);
export const CAST_PATTERN_SIZES = Object.freeze({
  "card": [300, 420],
  "image-large": [300, 460],
  "image-small": [460, 180],
  "circle": [280, 360],
  "banner": [620, 170],
  "name-only": [420, 150]
});
export const IMAGE_SHAPES = Object.freeze([
  ["square", "四角"],
  ["rounded", "角丸"],
  ["circle", "丸"]
]);
export const EFFECT_KINDS = Object.freeze([
  ["neon-frame", "ネオン枠"],
  ["glitch", "グリッチ帯"],
  ["scanline", "走査線"],
  ["grid", "発光グリッド"],
  ["stripes", "斜めストライプ"],
  ["sparkle", "粒子／スパークル"],
  ["vignette", "ヴィネット"],
  ["ring", "同心円リング"]
]);
export const ANIMATION_KINDS = Object.freeze([
  "none", "fade", "slide-left", "slide-right", "slide-up", "slide-down", "zoom", "glitch"
]);
export const ANIMATION_EASINGS = Object.freeze(["ease-out", "ease-in-out", "linear"]);

const frameStyleValues = FRAME_STYLES.map(([value]) => value);
const castPatternValues = CAST_PATTERNS.map(([value]) => value);
const imageShapeValues = IMAGE_SHAPES.map(([value]) => value);
const effectKindValues = EFFECT_KINDS.map(([value]) => value);

// Props every part carries: hide-when-empty, frame style, neon shadow, glow.
function commonProps(palette) {
  return {
    hideIfEmpty: true,
    frameStyle: "none",
    frameColor: palette.cyan,
    shadowBlur: 0,
    shadowColor: palette.cyan,
    glow: 0
  };
}

// Part type definitions: label, minimum size, default size and default props.
export const PART_TYPES = Object.freeze({
  title: {
    label: "タイトル",
    min: [120, 40],
    size: [640, 90],
    defaults: palette => ({
      text: "新しいタイトル", color: palette.cyan, fontSize: 48, fontWeight: 800, align: "left"
    })
  },
  text: {
    label: "本文",
    min: [120, 40],
    size: [560, 150],
    defaults: palette => ({
      text: "あらすじをここに書く。", color: palette.text, fontSize: 24, lineHeight: 1.6, align: "left"
    })
  },
  cast: {
    label: "キャスト枠",
    min: [120, 60],
    size: [300, 420],
    defaults: palette => ({
      slot: 1, pattern: "card", imageShape: "rounded", accentColor: palette.gold,
      showName: true, showTitle: true, showStyle: true, showPlayer: false
    })
  },
  image: {
    label: "画像",
    min: [100, 80],
    size: [420, 300],
    defaults: () => ({ imageUrl: "", fit: "cover", radius: 12 })
  },
  decoration: {
    label: "装飾",
    min: [40, 8],
    size: [520, 24],
    defaults: palette => ({ shape: "bar", color: palette.cyan, opacity: 0.9, thickness: 6 })
  },
  badge: {
    label: "バッジ",
    min: [90, 36],
    size: [220, 56],
    defaults: palette => ({
      text: "ACT 03", color: palette.bg, backgroundColor: palette.gold, fontSize: 24
    })
  },
  quote: {
    label: "台詞・引用",
    min: [180, 70],
    size: [620, 150],
    defaults: palette => ({
      text: "「台詞をここに」", speaker: "話者", color: palette.text, fontSize: 36
    })
  },
  effect: {
    label: "演出枠",
    min: [100, 60],
    size: [560, 320],
    defaults: palette => ({ kind: "neon-frame", color: palette.pink, opacity: 0.85 })
  }
});

export const PART_TYPE_NAMES = Object.freeze(Object.keys(PART_TYPES));

let idCounter = 0;
export function newPartId() {
  idCounter += 1;
  return `p_${idCounter}_${Math.random().toString(36).slice(2, 7)}`;
}

export function createPart(type, palette, { x = 80, y = 80, props = {}, animation = {}, id } = {}) {
  const definition = PART_TYPES[type];
  if (!definition) throw new Error(`未知のパーツ種別: ${type}`);
  return {
    id: id || newPartId(),
    type,
    x,
    y,
    w: definition.size[0],
    h: definition.size[1],
    z: 0,
    visible: true,
    props: { ...commonProps(palette), ...definition.defaults(palette), ...props },
    animation: { kind: "fade", delayMs: 0, durationMs: 600, easing: "ease-out", ...animation }
  };
}

export function createLayout(parts, palette) {
  parts.forEach((part, index) => { part.z = index + 1; });
  return {
    version: LAYOUT_VERSION,
    canvas: {
      width: CANVAS_WIDTH,
      height: CANVAS_HEIGHT,
      background: { kind: "color", value: palette.bg }
    },
    parts
  };
}

// ---- Cast slots / variable context ---------------------------------------

// One CAST1..6 slot: a public cast assigned from the archive, or hand-typed
// values. `title` is the handle (二つ名). null means the slot is empty.
export function normalizeCastSlot(raw) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const slot = {
    publicId: textValue(raw.publicId, 128),
    name: textValue(raw.name, 200),
    title: textValue(raw.title, 200),
    player: textValue(raw.player, 200),
    style: textValue(raw.style, 200),
    imageUrl: normalizeImageUrl(raw.imageUrl)
  };
  return slot.name || slot.title || slot.player || slot.style || slot.imageUrl ? slot : null;
}

export function emptyCastSlots() {
  return Array.from({ length: MAX_CAST_SLOTS }, () => null);
}

// Sample slots so the editor previews sensibly before/without the public
// cast fetch. Clearly labelled as samples; assigning a real cast replaces it.
export function sampleCastSlots() {
  const slots = emptyCastSlots();
  slots[0] = {
    publicId: "", name: "サンプルキャスト1", title: "sample-one",
    player: "サンプルPL", style: "カタナ◎ / フェイト", imageUrl: ""
  };
  slots[1] = {
    publicId: "", name: "サンプルキャスト2", title: "sample-two",
    player: "サンプルPL", style: "カブト◎ / アヤカシ●", imageUrl: ""
  };
  return slots;
}

const VARIABLE_PATTERN = /\{\{\s*(act|cast([1-6]))\.([a-zA-Z]+)\s*\}\}/g;

// Every insertable variable, for the click-to-insert palette.
export const VARIABLES = Object.freeze([
  "{{act.title}}",
  ...Array.from({ length: MAX_CAST_SLOTS }, (_, index) => index + 1).flatMap(slot => [
    `{{cast${slot}.name}}`,
    `{{cast${slot}.title}}`,
    `{{cast${slot}.player}}`,
    `{{cast${slot}.style}}`
  ])
]);

// Substitutes {{act.title}} / {{castN.name|title|player|style}} from the
// context { act: { title }, casts: [slot|null, ...] }. A known variable with
// no value becomes "" and flags `empty` (drives hideIfEmpty); unknown
// variables are left as written.
export function resolveVars(text, context) {
  let empty = false;
  const missing = [];
  const resolved = String(text ?? "").replace(VARIABLE_PATTERN, (match, who, slotNumber, key) => {
    const source = who === "act" ? context?.act : context?.casts?.[Number(slotNumber) - 1];
    const value = source ? source[key] : undefined;
    if (value === undefined || value === null || value === "") {
      empty = true;
      missing.push(match);
      return "";
    }
    return String(value);
  });
  return { text: resolved, empty, missing };
}

// Whether a part has nothing to show in this context (an unassigned cast
// slot, or text whose variables resolved empty).
export function partIsEmpty(part, context) {
  if (part.type === "cast") return !context?.casts?.[part.props.slot - 1];
  if (["title", "text", "badge", "quote"].includes(part.type)) {
    if (resolveVars(part.props.text || "", context).empty) return true;
    if (part.type === "quote" && part.props.speaker) {
      return resolveVars(part.props.speaker, context).empty;
    }
  }
  return false;
}

// ---- Normalisation / validation ------------------------------------------

function normalizeProps(type, rawProps, palette) {
  const definition = PART_TYPES[type];
  const defaults = { ...commonProps(palette), ...definition.defaults(palette) };
  const raw = rawProps && typeof rawProps === "object" && !Array.isArray(rawProps) ? rawProps : {};
  const props = { ...defaults };

  props.hideIfEmpty = raw.hideIfEmpty !== false;
  props.frameStyle = enumValue(raw.frameStyle, frameStyleValues, defaults.frameStyle);
  props.frameColor = normalizeColor(raw.frameColor, defaults.frameColor);
  props.shadowBlur = clampNumber(raw.shadowBlur ?? defaults.shadowBlur, 0, 60);
  props.shadowColor = normalizeColor(raw.shadowColor, defaults.shadowColor);
  props.glow = clampNumber(raw.glow ?? defaults.glow, 0, 40);

  if ("text" in defaults) props.text = textValue(raw.text ?? defaults.text);
  if ("color" in defaults) props.color = normalizeColor(raw.color, defaults.color);
  if ("backgroundColor" in defaults) {
    props.backgroundColor = normalizeColor(raw.backgroundColor, defaults.backgroundColor);
  }
  if ("fontSize" in defaults) {
    props.fontSize = clampNumber(raw.fontSize ?? defaults.fontSize, 10, 160);
  }
  if ("fontWeight" in defaults) {
    props.fontWeight = FONT_WEIGHTS.includes(Number(raw.fontWeight))
      ? Number(raw.fontWeight)
      : defaults.fontWeight;
  }
  if ("align" in defaults) props.align = enumValue(raw.align, ALIGNS, defaults.align);
  if ("lineHeight" in defaults) {
    props.lineHeight = clampNumber(raw.lineHeight ?? defaults.lineHeight, 1, 3);
  }
  if ("opacity" in defaults) props.opacity = clampNumber(raw.opacity ?? defaults.opacity, 0, 1);
  if ("thickness" in defaults) {
    props.thickness = clampNumber(raw.thickness ?? defaults.thickness, 1, 40);
  }

  if (type === "cast") {
    props.slot = Math.round(clampNumber(raw.slot ?? defaults.slot, 1, MAX_CAST_SLOTS));
    props.pattern = enumValue(raw.pattern, castPatternValues, defaults.pattern);
    props.imageShape = enumValue(raw.imageShape, imageShapeValues, defaults.imageShape);
    props.accentColor = normalizeColor(raw.accentColor, defaults.accentColor);
    for (const key of ["showName", "showTitle", "showStyle", "showPlayer"]) {
      props[key] = raw[key] === undefined ? defaults[key] : raw[key] === true;
    }
  }
  if (type === "image") {
    // The prototype stored imageId; accept it when it is actually a URL.
    props.imageUrl = normalizeImageUrl(raw.imageUrl ?? raw.imageId ?? "");
    props.fit = enumValue(raw.fit, IMAGE_FITS, defaults.fit);
    props.radius = clampNumber(raw.radius ?? defaults.radius, 0, 80);
  }
  if (type === "decoration") {
    props.shape = enumValue(raw.shape, DECORATION_SHAPES, defaults.shape);
  }
  if (type === "quote") props.speaker = textValue(raw.speaker ?? defaults.speaker, 500);
  if (type === "effect") props.kind = enumValue(raw.kind, effectKindValues, defaults.kind);

  return props;
}

export function normalizePart(raw, index, palette) {
  if (!raw || typeof raw !== "object" || !PART_TYPES[raw.type]) {
    throw new Error(`未知のパーツ種別: ${raw?.type}`);
  }
  const definition = PART_TYPES[raw.type];
  const w = clampNumber(raw.w ?? definition.size[0], definition.min[0], CANVAS_WIDTH);
  const h = clampNumber(raw.h ?? definition.size[1], definition.min[1], CANVAS_HEIGHT);
  const animation = raw.animation && typeof raw.animation === "object" ? raw.animation : {};
  return {
    id: typeof raw.id === "string" && raw.id ? raw.id : newPartId(),
    type: raw.type,
    x: clampNumber(raw.x ?? 80, -w + 40, CANVAS_WIDTH - 40),
    y: clampNumber(raw.y ?? 80, -h + 40, CANVAS_HEIGHT - 40),
    w,
    h,
    z: clampNumber(raw.z ?? index + 1, -999, 999),
    visible: raw.visible !== false,
    props: normalizeProps(raw.type, raw.props, palette),
    animation: {
      kind: enumValue(animation.kind, ANIMATION_KINDS, "fade"),
      delayMs: clampNumber(animation.delayMs ?? 0, 0, 10000),
      durationMs: clampNumber(animation.durationMs ?? 600, 0, 5000),
      easing: enumValue(animation.easing, ANIMATION_EASINGS, "ease-out")
    }
  };
}

function normalizeLayout(rawLayout, frame, palette) {
  if (rawLayout === undefined || rawLayout === null) return createLayout([], palette);
  if (typeof rawLayout !== "object" || Array.isArray(rawLayout)) {
    throw new Error(`${frame}: layoutが不正です`);
  }
  if (rawLayout.version !== LAYOUT_VERSION) {
    throw new Error(`${frame}: 対応していないlayout versionです（version: ${rawLayout.version}）`);
  }
  if (!Array.isArray(rawLayout.parts)) throw new Error(`${frame}: partsは配列が必要です`);
  if (rawLayout.parts.length > MAX_PARTS) {
    throw new Error(`${frame}: パーツ上限${MAX_PARTS}を超えています（${rawLayout.parts.length}個）`);
  }
  const parts = rawLayout.parts.map((raw, index) => normalizePart(raw, index, palette));
  if (parts.filter(part => part.type === "cast").length > MAX_CAST_PARTS) {
    throw new Error(`${frame}: cast上限${MAX_CAST_PARTS}を超えています`);
  }
  const seen = new Set();
  for (const part of parts) {
    if (seen.has(part.id)) part.id = newPartId();
    seen.add(part.id);
  }
  const background = rawLayout.canvas?.background;
  return {
    version: LAYOUT_VERSION,
    canvas: {
      width: CANVAS_WIDTH,
      height: CANVAS_HEIGHT,
      background: {
        kind: "color",
        value: normalizeColor(background?.kind === "color" ? background.value : undefined, palette.bg)
      }
    },
    parts
  };
}

// Validates a whole editor state. Throws an Error with a message for the
// writer on anything structural (unknown version, wrong section count or
// order, unknown mode for a frame, part/cast limits); values inside a part
// are clamped / enum-checked / colour-fallbacked instead of rejected.
export function validateState(raw, palette) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    throw new Error("JSONの形式が不正です");
  }
  if (raw.version !== LAYOUT_VERSION) {
    throw new Error(`対応していないversionです（version: ${raw.version}）`);
  }
  if (!Array.isArray(raw.sections) || raw.sections.length !== SCENE_FRAMES.length) {
    throw new Error(`sectionsは${SCENE_FRAMES.length}構成必要です`);
  }
  const sections = raw.sections.map((section, index) => {
    const frame = SCENE_FRAMES[index];
    if (!section || typeof section !== "object" || section.key !== frame) {
      throw new Error(`構成${index + 1}のkeyは "${frame}" が必要です`);
    }
    if (!isValidMode(frame, section.mode)) {
      throw new Error(`${frame}: modeが不正です（${section.mode}）`);
    }
    return { key: frame, mode: section.mode, layout: normalizeLayout(section.layout, frame, palette) };
  });

  let casts = emptyCastSlots();
  if (raw.casts !== undefined) {
    if (!Array.isArray(raw.casts) || raw.casts.length > MAX_CAST_SLOTS) {
      throw new Error(`castsは最大${MAX_CAST_SLOTS}枠の配列が必要です`);
    }
    casts = emptyCastSlots().map((_, index) => normalizeCastSlot(raw.casts[index]));
  }

  return {
    version: LAYOUT_VERSION,
    act: { title: textValue(raw.act?.title ?? "", 500) },
    casts,
    sections
  };
}

export function parseState(text, palette) {
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error("JSONとして読み取れませんでした");
  }
  return validateState(parsed, palette);
}

export function serializeState(state) {
  return JSON.stringify(state, null, 2);
}

// Changing a section's mode never touches its custom layout.
export function withSectionMode(state, frame, mode) {
  if (!isValidMode(frame, mode)) throw new Error(`${frame}: modeが不正です（${mode}）`);
  const next = JSON.parse(JSON.stringify(state));
  const section = next.sections.find(item => item.key === frame);
  if (!section) throw new Error(`未知の構成: ${frame}`);
  section.mode = mode;
  return next;
}

// Whether a part of `type` may still be added, with the reason when not.
export function canAddPart(layout, type) {
  if (layout.parts.length >= MAX_PARTS) {
    return { ok: false, reason: `1画面${MAX_PARTS}個までです。追加するにはパーツを削除してください。` };
  }
  if (type === "cast" && layout.parts.filter(part => part.type === "cast").length >= MAX_CAST_PARTS) {
    return { ok: false, reason: `cast枠は${MAX_CAST_PARTS}個までです。` };
  }
  return { ok: true, reason: "" };
}

export function nextZ(layout) {
  return Math.max(0, ...layout.parts.map(part => part.z)) + 1;
}

// Swaps the z of a part with its neighbour in `dir` (+1 front, -1 back).
// Returns false when it is already at that end.
export function movePartZ(layout, partId, dir) {
  const sorted = [...layout.parts].sort((a, b) => a.z - b.z);
  const index = sorted.findIndex(part => part.id === partId);
  const neighbour = sorted[index + dir];
  if (index < 0 || !neighbour) return false;
  const z = neighbour.z;
  neighbour.z = sorted[index].z;
  sorted[index].z = z;
  return true;
}

// ---- Animation ------------------------------------------------------------

export function keyframesFor(kind) {
  switch (kind) {
    case "fade":
      return [{ opacity: 0 }, { opacity: 1 }];
    case "slide-left":
      return [
        { opacity: 0, transform: "translateX(-70px)" },
        { opacity: 1, transform: "translateX(0)" }
      ];
    case "slide-right":
      return [
        { opacity: 0, transform: "translateX(70px)" },
        { opacity: 1, transform: "translateX(0)" }
      ];
    case "slide-up":
      return [
        { opacity: 0, transform: "translateY(50px)" },
        { opacity: 1, transform: "translateY(0)" }
      ];
    case "slide-down":
      return [
        { opacity: 0, transform: "translateY(-50px)" },
        { opacity: 1, transform: "translateY(0)" }
      ];
    case "zoom":
      return [
        { opacity: 0, transform: "scale(.75)" },
        { opacity: 1, transform: "scale(1)" }
      ];
    case "glitch":
      return [
        { opacity: 0, transform: "translateX(-8px)", filter: "hue-rotate(90deg)" },
        { opacity: 1, transform: "translateX(6px)" },
        { opacity: 0.4, transform: "translateX(-4px)" },
        { opacity: 1, transform: "translateX(0)", filter: "none" }
      ];
    default:
      return [{ opacity: 1 }, { opacity: 1 }];
  }
}

// ---- Default state --------------------------------------------------------

function titleSampleLayout(palette) {
  const parts = [
    createPart("badge", palette, {
      x: 80, y: 56, props: { text: "ACT 03" }, animation: { kind: "fade", delayMs: 0 }
    }),
    createPart("title", palette, {
      x: 80, y: 130,
      props: { text: "{{act.title}}", fontSize: 54, glow: 18 },
      animation: { kind: "slide-left", delayMs: 150 }
    }),
    createPart("text", palette, {
      x: 84, y: 310,
      props: {
        text: "{{cast1.name}}（{{cast1.title}}）と\n{{cast2.name}}（{{cast2.title}}）の護衛依頼。",
        fontSize: 26
      },
      animation: { kind: "fade", delayMs: 350 }
    }),
    createPart("cast", palette, {
      x: 740, y: 80,
      props: {
        slot: 1, pattern: "image-large", imageShape: "rounded",
        frameStyle: "neon", frameColor: palette.gold,
        shadowBlur: 24, shadowColor: palette.gold
      },
      animation: { kind: "slide-right", delayMs: 300 }
    }),
    createPart("cast", palette, {
      x: 1010, y: 110,
      props: {
        slot: 2, pattern: "circle", imageShape: "circle", accentColor: palette.orange,
        frameStyle: "corner", frameColor: palette.orange,
        shadowBlur: 18, shadowColor: palette.pink
      },
      animation: { kind: "slide-right", delayMs: 500 }
    }),
    createPart("effect", palette, {
      x: 720, y: 60,
      props: { kind: "neon-frame", opacity: 0.55 },
      animation: { kind: "fade", delayMs: 200 }
    })
  ];
  parts[3].w = 240; parts[3].h = 440;
  parts[4].w = 230; parts[4].h = 380;
  return createLayout(parts, palette);
}

function finaleSampleLayout(palette) {
  return createLayout([
    createPart("title", palette, {
      x: 90, y: 80, props: { text: "CAST", color: palette.pink, fontSize: 64 },
      animation: { kind: "zoom" }
    }),
    createPart("quote", palette, {
      x: 100, y: 250,
      props: {
        text: "「天然ものなら、\nどこへでも行きます」",
        speaker: "{{cast2.name}}", color: palette.cream, fontSize: 40, glow: 12
      },
      animation: { kind: "slide-up", delayMs: 300 }
    }),
    createPart("decoration", palette, {
      x: 100, y: 480, animation: { kind: "fade", delayMs: 500 }
    })
  ], palette);
}

// First-run state: the title frame opens in custom mode with a sample layout,
// the finale keeps a sample layout behind its A pattern (mode switches keep
// layouts), everything else plays the existing A pattern.
export function createDefaultState(palette) {
  const layouts = {
    title: titleSampleLayout(palette),
    finale: finaleSampleLayout(palette)
  };
  return {
    version: LAYOUT_VERSION,
    act: { title: "クリスマス・オーヴァドライヴ" },
    casts: sampleCastSlots(),
    sections: SCENE_FRAMES.map(frame => ({
      key: frame,
      mode: frame === "title" ? "custom" : "a",
      layout: layouts[frame] || createLayout([], palette)
    }))
  };
}
