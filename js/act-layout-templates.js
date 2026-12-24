// Ready-made layouts to start a custom frame from, close to patterns A and B (not identical). Pure data.
import { createLayout, createPart } from "./act-layout-core.js?v=e5d2441f";

const part = (type, x, y, w, h, props = {}, more = {}) => ({
  ...createPart(type, { x, y, props, animation: more.animation }), w, h, ...(more.phase === 2 ? { phase: 2 } : {})
});

const badge = (x, y) => part("badge", x, y, 320, 52, { text: "HANDOUT // PC{{pc.number}}", fontSize: 22 });
const heading = (x, y) => part("title", x, y, 640, 90, { text: "{{pc.handoutTitle}}", fontSize: 40 }, { animation: { delayMs: 100 } });

export const TEMPLATES = Object.freeze({
  "handout-assign": [
    {
      id: "a", label: "A風（本文→右に公開）",
      build: () => createLayout([
        badge(60, 40),
        heading(60, 110),
        part("text", 60, 220, 620, 450, { text: "{{pc.handout}}", typewriter: true, typeCharMs: 24 }, { animation: { delayMs: 300 } }),
        part("block", 740, 60, 480, 600, {}, { phase: 2, animation: { durationMs: 300 } })
      ])
    },
    {
      id: "b", label: "B風（左に丸い肖像）",
      build: () => createLayout([
        part("block", 50, 60, 480, 600, {}, { phase: 2, animation: { durationMs: 300 } }),
        badge(580, 40),
        heading(580, 110),
        part("text", 580, 220, 320, 50, { text: "CONNECTION : {{pc.connection}}", fontSize: 22, color: "theme:gold" }),
        part("text", 920, 220, 300, 50, { text: "SUIT : {{pc.suit}}", fontSize: 22, color: "theme:gold" }),
        part("text", 580, 290, 640, 380, { text: "{{pc.handoutText}}", typewriter: true, typeCharMs: 24 }, { animation: { delayMs: 300 } })
      ])
    }
  ]
});
