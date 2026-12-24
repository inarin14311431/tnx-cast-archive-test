// The blocks of the custom pattern (part type "block"): DOM and playback. A block draws itself to fit its own box
// (container query units in the CSS), and at rest shows its final state: that is what the editor and reduced motion see.
import { ASSIGN_TIMING, PC_SLOT, castForSlot, cssColor, normalizePortraitUrl } from "./act-layout-core.js?v=e5d2441f";

function element(doc, tag, className, text) {
  const node = doc.createElement(tag);
  node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function fillBlock(doc, body, part, context) {
  const props = part.props;
  const cast = castForSlot(props.slot, context);
  const block = element(doc, "div", "act-assign");
  block.dataset.step = "assigned";
  block.style.color = cssColor(props.accentColor);

  const ring = element(doc, "div", "act-assign__ring");
  const portrait = element(doc, "div", "act-assign__portrait");
  const imageUrl = normalizePortraitUrl(cast?.imageUrl);
  if (imageUrl) {
    const img = element(doc, "img", "act-cast__image");
    img.src = imageUrl;
    img.alt = "";
    portrait.append(img);
  } else {
    portrait.append(element(doc, "span", "act-cast__glyph", cast ? "👤" : "？"));
  }
  ring.append(portrait, element(doc, "span", "act-assign__state", "MATCH FOUND"));

  const who = element(doc, "div", "act-assign__who");
  const number = props.slot === PC_SLOT ? `PC${cast?.number ?? ""}` : `CAST${props.slot}`;
  who.append(element(doc, "p", "act-assign__micro", `${number} // CAST ASSIGNED`));
  if (cast?.title) who.append(element(doc, "p", "act-assign__handle", `“${cast.title}”`));
  who.append(element(doc, "h4", "act-assign__name", cast?.name || "未登録"));
  if (props.showPlayer && cast?.player) who.append(element(doc, "p", "act-assign__player", `PL: ${cast.player}`));

  const cards = element(doc, "div", "act-assign__cards is-flipped");
  if (props.showStyleCards) {
    String(cast?.style || "").split(" / ").filter(Boolean).forEach((label, index) => {
      const card = element(doc, "div", "act-assign__card");
      card.style.setProperty("--act-card-index", String(index));
      const inner = element(doc, "div", "act-assign__card-inner");
      inner.append(element(doc, "div", "act-assign__card-back"), element(doc, "div", "act-assign__card-front", label));
      card.append(inner);
      cards.append(card);
    });
  }
  block.append(ring, who);
  if (cards.childElementCount) block.append(cards);
  body.append(block);
}

// SEARCHING → MATCH FOUND (the portrait) → the name → the style cards turn over. The timers stop mattering once the
// screen is replaced: they only touch this block's own nodes.
export function playBlock(node, part, { delayMs = 0, reducedMotion = false } = {}) {
  const block = node.querySelector(".act-assign");
  if (!block || reducedMotion) return;
  const view = node.ownerDocument.defaultView;
  const state = block.querySelector(".act-assign__state");
  const cards = block.querySelector(".act-assign__cards");
  const step = (name, label) => {
    block.dataset.step = name;
    state.textContent = label;
  };
  step("searching", "SEARCHING");
  cards?.classList.remove("is-flipped");
  const found = delayMs + part.props.searchMs;
  view.setTimeout(() => step("found", "MATCH FOUND"), found);
  view.setTimeout(() => step("assigned", "MATCH FOUND"), found + ASSIGN_TIMING.found);
  view.setTimeout(() => cards?.classList.add("is-flipped"), found + ASSIGN_TIMING.found + ASSIGN_TIMING.cardsAfter);
}
