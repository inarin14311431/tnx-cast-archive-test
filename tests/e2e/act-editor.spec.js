// act-editor.html (the standalone free-layout editor): the tabs and categories of the property panel, and the cast dialog.
import { expect, test } from "@playwright/test";

const CAST_ROW = {
  public_id: "TNX-EDITOR1", player_name: "PLAYER 1", character_name: "テストキャスト1", handle: "ハンドル1",
  style_1: "カタナ", style_1_mark: "◎", style_2: "カゼ", style_2_mark: "●", style_3: "ニューロ", style_3_mark: "", image_url: ""
};

async function openEditor(page) {
  await page.route("**/rest/v1/characters*", route => route.fulfill({ json: [CAST_ROW] }));
  await page.goto("/act-editor.html");
  await page.evaluate(() => localStorage.removeItem("tnx-act-layout-editor-v1"));
  await page.reload();
  await page.locator(".act-editor__modes button", { hasText: "カスタム" }).click();
  // start from an empty canvas: the sample layout already holds six parts
  const layers = page.locator("#act-layers .act-editor__layer button:first-child");
  while (await layers.count()) {
    await layers.first().click();
    await page.keyboard.press("Delete");
  }
}

const savedParts = page => page.evaluate(() => JSON.parse(localStorage.getItem("tnx-act-layout-editor-v1"))
  .sections.find(section => section.key === "title").layout.parts);

const category = (page, id) => page.locator(`.act-editor__category[data-category="${id}"]`);

// every control of every part type, by category: a setting must not get lost when the panel is rearranged
const TEXT_CATEGORIES = ["basic", "content", "look", "textFx", "textMotion", "frame", "transform", "animation", "motion"];
const PLAIN_CATEGORIES = ["basic", "content", "look", "frame", "transform", "animation", "motion"];

test("each part type shows its categories and every control sits in one of them", async ({ page }) => {
  await openEditor(page);
  // in the order of the palette
  const expected = { title: TEXT_CATEGORIES, text: TEXT_CATEGORIES, cast: PLAIN_CATEGORIES, image: PLAIN_CATEGORIES,
    decoration: PLAIN_CATEGORIES, badge: TEXT_CATEGORIES, quote: TEXT_CATEGORIES, shape: PLAIN_CATEGORIES, effect: PLAIN_CATEGORIES,
    block: PLAIN_CATEGORIES, lineup: PLAIN_CATEGORIES, bootLog: PLAIN_CATEGORIES };
  const labels = await page.locator("#act-palette button").allTextContents();
  expect(labels).toHaveLength(Object.keys(expected).length);
  for (const [index, type] of Object.keys(expected).entries()) {
    await page.locator("#act-palette button").nth(index).click();
    await expect(page.locator(".act-editor__prop-tabs button.is-active")).toHaveText("パーツ");
    const ids = await page.locator(".act-editor__category").evaluateAll(nodes => nodes.map(node => node.dataset.category));
    expect(ids, type).toEqual(expected[type]);
    expect(await page.locator("#act-props .act-editor__field:not(.act-editor__category .act-editor__field)").count()).toBe(0);
    await page.keyboard.press("Delete");
  }
});

test("a closed category is marked once a value leaves the default, and stays open across changes", async ({ page }) => {
  await openEditor(page);
  await page.locator("#act-palette button", { hasText: "本文" }).click();
  const transform = category(page, "transform");
  await expect(transform).not.toHaveAttribute("open", "");
  await expect(transform.locator(".act-editor__changed")).toHaveCount(0);
  await transform.locator("summary").click();
  const rotation = transform.locator(".act-editor__field", { hasText: "回転（度）" }).locator("input");
  await rotation.fill("12");
  await rotation.blur();
  await expect(category(page, "transform")).toHaveAttribute("open", "");
  await expect(category(page, "transform").locator(".act-editor__changed")).toHaveCount(1);
  expect((await savedParts(page))[0].props.rotation).toBe(12);
  await category(page, "transform").locator("summary").click();
  await page.locator("#act-palette button", { hasText: "バッジ" }).click();
  await expect(category(page, "transform")).not.toHaveAttribute("open", "");
});

test("the scene tab holds the background and motion, and selecting a part returns to the part tab", async ({ page }) => {
  await openEditor(page);
  await expect(page.locator(".act-editor__prop-tabs button.is-active")).toHaveText("シーン");
  await expect(page.locator("#act-props h3")).toHaveText(["キャンバス背景", "カメラワーク", "入りのトランジション"]);
  await page.locator("#act-palette button", { hasText: "本文" }).click();
  await page.locator(".act-editor__prop-tabs button", { hasText: "シーン" }).click();
  await expect(page.locator(".act-editor__category")).toHaveCount(0);
  await page.locator("#act-layers .act-editor__layer button").first().click();
  await expect(page.locator(".act-editor__prop-tabs button.is-active")).toHaveText("シーン");
  await page.locator(".act-editor__prop-tabs button", { hasText: "パーツ" }).click();
  await expect(category(page, "basic")).toBeVisible();
});

test("casts are assigned in a dialog, and keys pressed there leave the canvas alone", async ({ page }) => {
  await openEditor(page);
  await page.locator("#act-palette button", { hasText: "本文" }).click();
  await expect(page.locator("#act-cast-dialog")).toBeHidden();
  await page.locator("#act-casts-open").click();
  const select = page.locator("#act-cast-slots select").first();
  await expect(select).toBeEnabled();
  await select.selectOption("0");
  await page.locator("#act-cast-close").focus();
  await page.keyboard.press("Delete");
  await page.locator("#act-cast-close").click();
  await expect(page.locator("#act-cast-dialog")).toBeHidden();
  expect(await savedParts(page)).toHaveLength(1);
  const casts = await page.evaluate(() => JSON.parse(localStorage.getItem("tnx-act-layout-editor-v1")).casts);
  expect(casts[0].name).toBe("テストキャスト1");
});

test("a handout template is loaded, edited by step, and undone", async ({ page }) => {
  await openEditor(page);
  await expect(page.locator("#act-template")).toBeVisible();
  await page.locator("#act-tabs > button", { hasText: "ハンドアウト" }).click();
  await page.locator(".act-editor__modes button", { hasText: "カスタム" }).click();
  await page.locator("#act-template").selectOption("a");
  await expect(page.locator("#act-stage .act-assign__name")).toHaveText("サンプルキャスト1");
  await expect(page.locator("#act-layers")).toContainText("〔2段目〕割り当て公開");
  await page.locator("#act-phase-view").selectOption("1");
  await expect(page.locator("#act-stage .act-part--block")).toBeHidden();
  await page.locator("#act-phase-view").selectOption("2");
  await expect(page.locator("#act-stage .act-part--block")).toBeVisible();
  await expect(page.locator("#act-stage .act-part--title")).toBeHidden();
  await page.locator("#act-phase-view").selectOption("0");
  await page.locator("#act-undo").click();
  await expect(page.locator("#act-stage .act-part--block")).toHaveCount(0);
});
