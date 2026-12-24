import { test, expect } from "@playwright/test";
import { TEMPLATES } from "../../js/act-layout-templates.js";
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

test("a typing text part appears character by character and keeps its place", async ({ page }) => {
  const typed = { ...heading("あいうえおかきくけこさしすせそたちつてと"), id: "typed" };
  typed.props = { ...typed.props, typewriter: true, typeCharMs: 200 };
  await open(page, data({ customScenes: { ...customScenes, title: layout([typed]) } }));
  const part = screen(page, "title").locator(".act-part--text");
  await expect(part.locator(".act-text__rest")).not.toBeEmpty({ timeout: 20_000 });
  // the size only: the screen itself is still sliding in
  const size = () => part.locator(".act-text__content").evaluate(node => [node.offsetWidth, node.offsetHeight]);
  const before = await size();
  await expect(part.locator(".act-text__typed")).toHaveText("あいうえおかきくけこさしすせそたちつてと", { timeout: 15_000 });
  await expect(part.locator(".act-text__rest")).toBeEmpty();
  expect(await size()).toEqual(before);
});

test("with reduced motion the whole text is there at once", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const typed = heading("全文を最初から出す");
  typed.props = { ...typed.props, typewriter: true, typeCharMs: 500 };
  await open(page, data({ customScenes: { ...customScenes, title: layout([typed]) } }));
  await expect(screen(page, "title")).toContainText("全文を最初から出す", { timeout: 20_000 });
  await expect(screen(page, "title").locator(".act-text__rest")).toHaveCount(0);
});

test("parts of the second step wait for the ASSIGN button, on every PC", async ({ page }) => {
  test.setTimeout(120_000);
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  const template = TEMPLATES["handout-assign"].find(item => item.id === "b").build();
  await open(page, data({ scenes: { "handout-assign": "custom" }, customScenes: { "handout-assign": template } }));
  const advance = page.locator(".neotokyo-sequence__advance");
  const assign = screen(page, "handout-assign");
  for (let guard = 0; guard < 4 && !(await assign.count()); guard += 1) await advance.click();
  for (const [index, name] of ["夜明けのランナー", "鋼鉄の番犬", "境界線の観測者"].entries()) {
    await expect(advance).toHaveText(`ASSIGN // PC${index + 1}`);
    await expect(assign.locator(".act-assign")).toBeHidden();
    await advance.click();
    await expect(assign.locator(".act-assign__name")).toHaveText(name);
    await expect(assign.locator(".act-assign")).toHaveAttribute("data-step", "assigned");
    await expect(assign.locator(".act-assign__cards")).toHaveClass(/is-flipped/);
    await expect(advance).toHaveText(index < 2 ? `NEXT // HANDOUT 0${index + 2}` : "NEXT // ACT SUMMARY");
    await advance.click();
  }
  expect(errors).toEqual([]);
});

test("the cast list shows as many casts as the act has, inside its box", async ({ page }) => {
  test.setTimeout(120_000);
  const template = TEMPLATES.ready.find(item => item.id === "a").build();
  for (const count of [1, 3, 6]) {
    const casts = Array.from({ length: count }, (_, index) => ({ ...showcaseData.casts[index % showcaseData.casts.length], slot: `CAST ${index + 1}` }));
    await open(page, data({ casts, scenes: { ready: "custom" }, customScenes: { ready: template } }));
    const advance = page.locator(".neotokyo-sequence__advance");
    const ready = screen(page, "ready");
    for (let guard = 0; guard < 20 && !(await ready.count()); guard += 1) await advance.click();
    await expect(ready.locator(".act-lineup__item")).toHaveCount(count);
    const box = await ready.locator(".act-lineup").boundingBox();
    for (const item of await ready.locator(".act-lineup__item").all()) {
      await expect(async () => {
        const own = await item.boundingBox();
        expect(own.x).toBeGreaterThanOrEqual(box.x - 1);
        expect(own.x + own.width).toBeLessThanOrEqual(box.x + box.width + 1);
      }).toPass();
    }
  }
});

for (const id of ["a", "b", "c"]) {
  test(`the ${id} templates of every frame play through to the finale`, async ({ page }) => {
    test.setTimeout(120_000);
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    const layouts = Object.fromEntries(FRAMES.map(frame => [frame, TEMPLATES[frame].find(item => item.id === id).build()]));
    await open(page, data({ customScenes: layouts }));
    const advance = page.locator(".neotokyo-sequence__advance");
    if (id === "b") await expect(screen(page, "loading").locator(".act-boot__line").first()).toContainText("handshake ... ok");
    else await expect(screen(page, "loading")).toContainText(id === "a" ? "ACT FILE ACCESS" : "TOKYO N◎VA");
    await expect(screen(page, "title")).toContainText(showcaseData.actName, { timeout: 20_000 });
    await advance.click();
    await expect(screen(page, "trailer").locator(".act-part").first()).toBeVisible();
    await advance.click();
    for (let pc = 1; pc <= 3; pc += 1) {
      await expect(advance).toHaveText(`ASSIGN // PC${pc}`);
      await advance.click();
      await advance.click();
    }
    await expect(screen(page, "ready").locator(".act-lineup__item")).toHaveCount(3);
    await advance.click();
    await expect(screen(page, "finale").locator(".act-lineup__item")).toHaveCount(3);
    expect(errors).toEqual([]);
  });
}
