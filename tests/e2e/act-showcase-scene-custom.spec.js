import { test, expect } from "@playwright/test";
import { ACT_SLUG, installActShowcaseRoutes, showcaseData } from "./fixtures/act-showcase-data.js";

// docs/ACT_SHOWCASE_SCENES.md §8: the "custom" pattern (a free layout per frame, showcase_data.customScenes) on all six
// frames, and the fall back to pattern A for a frame whose layout cannot be used.
const FRAMES = ["loading", "title", "trailer", "handout-assign", "ready", "finale"];
const text = (id, value, box, props = {}) => ({ id, type: "text", ...box, props: { text: value, ...props } });
const layout = parts => ({ version: 1, canvas: { width: 1280, height: 720, background: { kind: "color", value: "theme:bg" } }, parts });
const cast = slot => ({ id: "cast", type: "cast", x: 860, y: 80, w: 340, h: 520, props: { slot, pattern: "image-large" } });
const heading = value => text("head", value, { x: 80, y: 60, w: 720, h: 90 }, { fontSize: 44, color: "theme:cyan" });
const body = value => text("body", value, { x: 80, y: 190, w: 720, h: 420 }, { fontSize: 28 });

const customScenes = {
  loading: layout([heading("ACCESS // {{act.title}}"), body("RL {{act.ruler}}")]),
  title: layout([heading("{{act.title}}"), body("<b>{{cast1.name}}</b>"), cast(1)]),
  trailer: layout([heading("{{act.trailerTitle}}"), body("{{act.trailer}}")]),
  "handout-assign": layout([heading("PC{{pc.number}} {{pc.name}}"), body("{{pc.handout}}"), cast("pc")]),
  ready: layout([heading("ACT READY"), cast(3)]),
  finale: layout([heading("FINALE {{act.title}}"), cast(1)])
};
const data = (extra = {}) => ({ ...showcaseData, scenes: Object.fromEntries(FRAMES.map(frame => [frame, "custom"])), customScenes, ...extra });
const screen = (page, frame) => page.locator(`.act-custom[data-scene="${frame}"]`);

async function open(page, showcase) {
  await installActShowcaseRoutes(page, showcase);
  await page.goto(`/act-showcase.html?id=${ACT_SLUG}&theme=nova&flip=fast`);
}

test("every frame plays its own layout with the values of the act", async ({ page }) => {
  test.setTimeout(120_000);
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await open(page, data());
  const advance = page.locator(".neotokyo-sequence__advance");

  await expect(screen(page, "loading")).toContainText(`ACCESS // ${showcaseData.actName}`);
  await expect(screen(page, "title")).toBeVisible({ timeout: 20_000 });
  // text from the act and from the layout is never read as HTML
  await expect(screen(page, "title")).toContainText("<b>夜明けのランナー</b>");
  await expect(advance).toHaveText("NEXT // ACT TRAILER");
  await advance.click();
  await expect(screen(page, "trailer")).toContainText("未明の警報");
  await advance.click();
  for (const [index, name] of ["夜明けのランナー", "鋼鉄の番犬", "境界線の観測者"].entries()) {
    await expect(screen(page, "handout-assign")).toContainText(`PC${index + 1} ${name}`);
    await expect(advance).toHaveText(index < 2 ? `NEXT // HANDOUT 0${index + 2}` : "NEXT // ACT SUMMARY");
    await advance.click();
  }
  await expect(screen(page, "ready")).toContainText("ACT READY");
  await expect(advance).toHaveText("OPEN FULL SHOWCASE");
  await advance.click();

  // the finale: the hero is the layout, the cast board of pattern A stays below it
  await expect(screen(page, "finale")).toContainText(`FINALE ${showcaseData.actName}`);
  await expect(screen(page, "finale").locator(".act-part").first()).toBeVisible();
  await expect(page.locator("#scene-opening")).toBeHidden();
  await expect(page.locator("#poster-showcase-board-v2")).toBeVisible();
  await expect(page.locator("#act-showcase-root")).toHaveAttribute("data-scene-pattern", "a");
  expect(errors).toEqual([]);
});

test("the canvas fits a phone screen", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 780 });
  await open(page, data());
  await expect(screen(page, "title")).toBeVisible({ timeout: 20_000 });
  const box = await screen(page, "title").locator(".act-custom__canvas").boundingBox();
  expect(box.width).toBeGreaterThan(200);
  expect(box.x).toBeGreaterThanOrEqual(-1);
  expect(box.x + box.width).toBeLessThanOrEqual(391);
});

test("a frame whose layout cannot be used plays pattern A", async ({ page }) => {
  await open(page, data({ customScenes: { ...customScenes, title: { ...customScenes.title, version: 9 } } }));
  await expect(page.locator(".neotokyo-sequence__screen--title")).toBeVisible({ timeout: 20_000 });
  await expect(screen(page, "title")).toHaveCount(0);
});
