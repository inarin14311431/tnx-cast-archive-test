import { test, expect } from "@playwright/test";
import { installShowcaseGeneratorMock, MOCK_PUBLIC_CASTS } from "./fixtures/showcase-generator-mock.mjs";

// docs/ACT_SHOWCASE_SCENES.md section 8.2: the generator opens the free-layout editor for a "custom" frame, previews with the
// act being made, keeps the result in the hidden field and publishes it as showcase_data.customScenes. Supabase is mocked.
test("a custom frame is edited in the dialog, comes back to the generator and is published", async ({ page }) => {
  await page.route("**/*", route => {
    const { hostname } = new URL(route.request().url());
    return hostname === "127.0.0.1" || hostname === "localhost" ? route.fallback() : route.abort();
  });
  const calls = await installShowcaseGeneratorMock(page, {
    rpc: { publish_act_showcase_for_current_user: "act-mock-id", replace_act_showcase_guests_for_current_user: null }
  });
  await page.goto("/showcase-generator.html");
  await expect(page.locator("html")).toHaveAttribute("data-showcase-generator-state", "ready", { timeout: 15_000 });
  await page.locator("#act-name").fill("カスタムの確認");
  await page.locator(`[data-public-character-id="${MOCK_PUBLIC_CASTS[0].id}"]`).click();
  const role = page.locator('[data-selected-index="0"] [data-field="quote"]');
  if (await role.isHidden()) await page.locator('#selected-casts [data-selected-index="0"] [data-action="toggle"]').click();
  await role.selectOption("カタナ");

  await page.locator("#showcase-scene-composition > summary").click();
  const row = page.locator('[data-scene-choice="title"]');
  await expect(row.locator(".scene-custom")).toBeHidden();
  await row.getByRole("button", { name: "カスタム" }).click();
  await expect(row.locator(".scene-custom__note")).toContainText("未作成");

  await row.getByRole("button", { name: "レイアウトを編集" }).click();
  const editor = page.frameLocator(".scene-editor-dialog iframe");
  await expect(editor.locator("#act-embed-title")).toContainText("TITLE");
  await expect(editor.locator("#act-tabs")).toBeHidden();
  await expect(editor.locator("#act-cast-slots")).toBeHidden();
  await expect(editor.locator("#act-palette button", { hasText: "画像" })).toHaveCount(0);
  await editor.locator("#act-palette button", { hasText: "本文" }).first().click();
  await editor.locator("#act-props textarea").fill("{{act.title}} / {{cast1.name}}");
  await editor.locator("#act-props textarea").blur();
  // the preview shows the values of the act in the generator
  await expect(editor.locator("#act-stage")).toContainText(`カスタムの確認 / ${MOCK_PUBLIC_CASTS[0].character_name}`);
  // the scene can be saved as a file and read back
  const download = page.waitForEvent("download");
  await editor.locator("#act-embed-export").click();
  const file = await (await download).path();
  await editor.locator("#act-props textarea").fill("書き換え");
  await editor.locator("#act-props textarea").blur();
  await editor.locator("#act-embed-file").setInputFiles(file);
  await expect(editor.locator("#act-stage")).toContainText("カスタムの確認 /");
  await editor.getByRole("button", { name: "生成画面に反映" }).click();

  await expect(page.locator(".scene-editor-dialog")).toHaveCount(0);
  await expect(row.locator(".scene-custom__note")).toHaveText("パーツ 1個");
  expect(await page.evaluate(() => localStorage.getItem("tnx-act-layout-editor-v1"))).toBeNull();

  await page.locator("#publish-cinematic-button").click();
  const published = () => calls.rpcCalls.filter(call => call.name === "publish_act_showcase_for_current_user");
  await expect.poll(() => published().length, { timeout: 20_000 }).toBe(1);
  const data = published()[0].body.p_showcase_data;
  expect(data.scenes).toEqual({ title: "custom" });
  expect(data.customScenes.title.parts[0].props.text).toBe("{{act.title}} / {{cast1.name}}");
});

test("loading a published act for editing brings its custom layouts back", async ({ page }) => {
  await page.route("**/*", route => {
    const { hostname } = new URL(route.request().url());
    return hostname === "127.0.0.1" || hostname === "localhost" ? route.fallback() : route.abort();
  });
  const customScenes = { title: { version: 1, parts: [{ id: "t", type: "text", props: { text: "保存済み" } }] } };
  const [first] = MOCK_PUBLIC_CASTS;
  const { obfuscatePublicId } = await import("../../js/showcase-restore-matching.js");
  const saved = {
    slug: "custom-restore", actName: "復元", rulerName: "",
    showcaseData: { version: 2, actName: "復元", theme: "nova", scenes: { title: "custom" }, customScenes,
      casts: [{ serial: obfuscatePublicId(first.public_id), fullName: "ハンドル1 テストキャスト1", styles: [{ label: "カタナ◎", handoutRole: true }], meta: [], tagline: "", handout: { title: "『カタナ』用ハンドアウト", body: "本文" } }]
    },
    participants: [{ characterId: first.id, characterPublicId: first.public_id, castOrder: 1, participationRole: "カタナ" }]
  };
  await installShowcaseGeneratorMock(page, {
    ownedActs: [{ slug: saved.slug, act_name: saved.actName, ruler_name: "", showcase_public: true, showcase_updated_at: "2026-09-09T00:00:00Z", updated_at: "2026-09-09T00:00:00Z" }],
    rpc: { get_owned_act_showcase_editor: saved }
  });
  await page.goto(`/showcase-generator.html?edit=${saved.slug}`);
  await expect(page.locator("#owned-showcase-status")).toContainText("アクト紹介を復元しました", { timeout: 15_000 });
  await page.locator("#showcase-scene-composition > summary").click();
  await expect(page.locator('[data-scene-choice="title"] .scene-custom__note')).toHaveText("パーツ 1個");
  expect(JSON.parse(await page.locator("#showcase-custom-scenes").inputValue())).toEqual(customScenes);
});
