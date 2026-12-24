// Ready-made layouts to start a custom frame from, close to patterns A and B (not identical). Pure data.
import { createLayout, createPart } from "./act-layout-core.js?v=690e95b2";

const part = (type, x, y, w, h, props = {}, more = {}) => ({
  ...createPart(type, { x, y, props, animation: more.animation }), w, h, ...(more.phase === 2 ? { phase: 2 } : {})
});

const badge = (x, y) => part("badge", x, y, 320, 52, { text: "HANDOUT // PC{{pc.number}}", fontSize: 22 });
const heading = (x, y) => part("title", x, y, 640, 90, { text: "{{pc.handoutTitle}}", fontSize: 40 }, { animation: { delayMs: 100 } });

const centred = (type, y, h, text, fontSize, delayMs = 0) =>
  part(type, 60, y, 1160, h, { text, fontSize, align: "center" }, { animation: { delayMs } });
const lineup = (x, y, w, h, look, delayMs) => part("block", x, y, w, h, { kind: "cast-lineup", look }, { animation: { delayMs, durationMs: 300 } });

export const TEMPLATES = Object.freeze({
  ready: [
    {
      id: "a", label: "A風（見出し＋カード一覧）",
      build: () => createLayout([
        centred("title", 50, 100, "ACT READY", 72),
        centred("text", 165, 56, "{{act.title}}", 30, 150),
        lineup(60, 250, 1160, 430, "card", 300)
      ])
    },
    {
      id: "b", label: "B風（中央に丸い肖像）",
      build: () => createLayout([
        lineup(60, 80, 1160, 420, "circle", 0),
        centred("title", 530, 90, "ACT READY", 60, 400),
        centred("text", 625, 50, "{{act.title}}", 26, 550)
      ])
    }
  ],
  finale: [
    {
      id: "a", label: "A風（アクト名＋一覧）",
      build: () => createLayout([
        centred("title", 40, 100, "{{act.title}}", 60),
        centred("text", 150, 50, "RL {{act.ruler}}", 24, 150),
        lineup(60, 230, 1160, 450, "card", 300)
      ])
    },
    {
      id: "b", label: "B風（キャストを横並びに）",
      build: () => createLayout([
        lineup(20, 20, 1240, 520, "card", 0),
        centred("title", 555, 100, "{{act.title}}", 60, 500),
        centred("text", 660, 44, "SCENARIO {{act.writer}}", 20, 650)
      ])
    }
  ],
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
