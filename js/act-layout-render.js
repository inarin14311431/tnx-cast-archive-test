// DOM rendering for free-layout act showcase parts (act-editor.html).
// Shared by the editor canvas and the preview playback; a future display page
// reuses the same part elements. All user text goes through textContent and
// image URLs are re-checked against the http(s) rule from the core.

import {
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  PC_SLOT,
  castForSlot,
  cssColor,
  keyframesFor,
  normalizeImageUrl,
  normalizePortraitUrl,
  partIsEmpty,
  resolveVars
} from "./act-layout-core.js?v=e7ca16d9";

function element(doc, tag, className, text) {
  const node = doc.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function applyFrameAndShadow(node, props) {
  if (props.shadowBlur > 0) {
    node.style.boxShadow = `0 0 ${props.shadowBlur}px ${cssColor(props.shadowColor)}`
      + (props.frameStyle === "neon"
        ? `, inset 0 0 ${Math.round(props.shadowBlur * 0.7)}px ${cssColor(props.shadowColor)}`
        : "");
  }
  if (props.frameStyle === "solid") node.style.border = `3px solid ${cssColor(props.frameColor)}`;
  else if (props.frameStyle === "neon") {
    node.style.border = `3px solid ${cssColor(props.frameColor)}`;
    if (!props.shadowBlur) {
      node.style.boxShadow = `0 0 20px ${cssColor(props.frameColor)}, inset 0 0 16px ${cssColor(props.frameColor)}`;
    }
  } else if (props.frameStyle === "double") {
    node.style.border = `6px double ${cssColor(props.frameColor)}`;
  }
  if (props.glow > 0) {
    node.style.textShadow = `0 0 ${props.glow}px currentColor, `
      + `0 0 ${Math.round(props.glow * 0.45)}px currentColor`;
  }
}

function appendCorners(doc, node, color) {
  for (const position of ["tl", "tr", "bl", "br"]) {
    const corner = element(doc, "span", `act-part__corner act-part__corner--${position}`);
    corner.style.borderColor = color;
    node.append(corner);
  }
}

function castFace(doc, cast, props) {
  const face = element(doc, "div", `act-cast__face act-cast__face--${props.imageShape}`);
  face.style.color = cssColor(props.accentColor);
  face.style.boxShadow = `inset 0 0 0 2px ${cssColor(props.accentColor)}`;
  const imageUrl = normalizePortraitUrl(cast?.imageUrl);
  if (imageUrl) {
    const img = element(doc, "img", "act-cast__image");
    img.src = imageUrl;
    img.alt = "";
    face.append(img);
  } else {
    face.append(element(doc, "span", "act-cast__glyph", cast ? "👤" : "？"));
  }
  return face;
}

function castInfo(doc, cast, props, mode) {
  const info = element(doc, "div", "act-cast__info");
  info.append(element(doc, "p", "act-cast__slot", props.slot === PC_SLOT ? `PC${cast?.number ?? ""}` : `CAST${props.slot}`));
  if (cast) {
    if (props.showName) info.append(element(doc, "h4", "act-cast__name", cast.name));
    if (props.showTitle && cast.title) {
      info.append(element(doc, "p", "act-cast__title", `“${cast.title}”`));
    }
    if (props.showStyle && cast.style) {
      info.append(element(doc, "p", "act-cast__style", cast.style));
    }
    if (props.showPlayer && cast.player) {
      info.append(element(doc, "p", "act-cast__player", `PL: ${cast.player}`));
    }
  } else {
    info.append(element(doc, "h4", "act-cast__name", "未登録"));
    if (mode === "edit") {
      info.append(element(
        doc, "p", "act-cast__style",
        props.hideIfEmpty ? "表示時は非表示" : "空のまま表示"
      ));
    }
  }
  return info;
}

function fillPart(doc, node, part, context, mode) {
  const props = part.props;
  if (part.type === "title" || part.type === "text") {
    node.style.color = cssColor(props.color);
    node.style.fontSize = `${props.fontSize}px`;
    node.style.textAlign = props.align;
    if (part.type === "title") node.style.fontWeight = String(props.fontWeight);
    else node.style.lineHeight = String(props.lineHeight);
    node.textContent = resolveVars(props.text, context).text;
    return;
  }
  if (part.type === "cast") {
    node.classList.add(`act-cast--${props.pattern}`);
    if (props.frameStyle === "none") node.style.borderColor = cssColor(props.accentColor);
    const cast = castForSlot(props.slot, context);
    const info = castInfo(doc, cast, props, mode);
    if (props.pattern === "name-only") node.append(info);
    else if (props.pattern === "banner") node.append(info, castFace(doc, cast, props));
    else node.append(castFace(doc, cast, props), info);
    return;
  }
  if (part.type === "image") {
    node.style.borderRadius = `${props.radius}px`;
    const imageUrl = normalizeImageUrl(props.imageUrl);
    if (imageUrl) {
      const img = element(doc, "img", "act-image__img");
      img.src = imageUrl;
      img.alt = "";
      img.style.objectFit = props.fit;
      node.append(img);
    } else {
      node.append(
        element(doc, "div", "act-image__placeholder", "🖼 画像"),
        element(doc, "small", "act-image__note", "画像URL未入力（アップロード基盤のURLを入れる）"),
        element(doc, "small", "act-image__note", `fit: ${props.fit}`)
      );
    }
    return;
  }
  if (part.type === "decoration") {
    node.classList.add(`act-decoration--${props.shape}`);
    node.style.color = cssColor(props.color);
    node.style.opacity = String(props.opacity);
    if (props.shape === "line") {
      node.style.borderTopWidth = `${props.thickness}px`;
      node.style.borderTopColor = cssColor(props.color);
    } else if (props.shape === "frame") {
      node.style.borderWidth = `${props.thickness}px`;
      node.style.borderColor = cssColor(props.color);
    } else {
      node.style.background = cssColor(props.color);
    }
    return;
  }
  if (part.type === "badge") {
    node.style.color = cssColor(props.color);
    node.style.background = cssColor(props.backgroundColor);
    node.style.fontSize = `${props.fontSize}px`;
    node.textContent = resolveVars(props.text, context).text;
    return;
  }
  if (part.type === "quote") {
    node.style.color = cssColor(props.color);
    node.style.fontSize = `${props.fontSize}px`;
    node.append(doc.createTextNode(resolveVars(props.text, context).text));
    if (props.speaker) {
      node.append(element(
        doc, "span", "act-quote__speaker",
        `— ${resolveVars(props.speaker, context).text}`
      ));
    }
    return;
  }
  if (part.type === "effect") {
    node.classList.add(`act-effect--${props.kind}`);
    node.style.color = cssColor(props.color);
    node.style.opacity = String(props.opacity);
    if (props.kind === "neon-frame") node.style.borderColor = cssColor(props.color);
  }
}

// Builds one part element at its canvas coordinates. In edit mode an empty
// hideIfEmpty part is shown as a ghost and the selected part gets a resize
// handle; in preview mode empty hideIfEmpty parts are not rendered at all.
export function createPartElement(part, context, { mode = "edit", selected = false, doc = document } = {}) {
  const empty = partIsEmpty(part, context);
  if (mode === "preview" && empty && part.props.hideIfEmpty) return null;
  const node = element(doc, "div", `act-part act-part--${part.type}`);
  node.dataset.partId = part.id;
  node.style.left = `${part.x}px`;
  node.style.top = `${part.y}px`;
  node.style.width = `${part.w}px`;
  node.style.height = `${part.h}px`;
  node.style.zIndex = String(part.z);
  if (!part.visible) node.style.display = "none";
  if (empty && part.props.hideIfEmpty) node.classList.add("act-part--empty-ghost");
  applyFrameAndShadow(node, part.props);
  fillPart(doc, node, part, context, mode);
  if (part.props.frameStyle === "corner") appendCorners(doc, node, cssColor(part.props.frameColor));
  if (mode === "edit" && selected) {
    node.classList.add("act-part--selected");
    const handle = element(doc, "div", "act-part__handle");
    handle.dataset.handle = "1";
    node.append(handle);
  }
  return node;
}

// Renders a whole layout into the stage element, applying the canvas
// background colour. The stage itself is sized/transformed by the caller.
export function renderLayout(stage, layout, context, options = {}) {
  const doc = stage.ownerDocument || document;
  stage.style.width = `${CANVAS_WIDTH}px`;
  stage.style.height = `${CANVAS_HEIGHT}px`;
  stage.style.backgroundColor = cssColor(layout.canvas.background.value);
  stage.replaceChildren();
  const parts = [...layout.parts].sort((a, b) => a.z - b.z);
  for (const part of parts) {
    const node = createPartElement(part, context, {
      ...options,
      selected: options.selectedId === part.id,
      doc
    });
    if (node) stage.append(node);
  }
}

// Plays the entrance animations of the visible parts already rendered in the
// stage (preview mode). With reduced motion every part simply appears.
export function playLayoutPreview(stage, layout, context, { reducedMotion = false } = {}) {
  const animations = [];
  for (const part of layout.parts) {
    if (!part.visible) continue;
    if (partIsEmpty(part, context) && part.props.hideIfEmpty) continue;
    const node = stage.querySelector(`[data-part-id="${CSS.escape(part.id)}"]`);
    if (!node || typeof node.animate !== "function") continue;
    animations.push(node.animate(
      keyframesFor(reducedMotion ? "none" : part.animation.kind),
      {
        delay: reducedMotion ? 0 : part.animation.delayMs,
        duration: Math.max(1, part.animation.durationMs),
        easing: part.animation.easing,
        fill: "backwards"
      }
    ));
  }
  return animations;
}
