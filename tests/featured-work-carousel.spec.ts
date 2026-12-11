import { expect, type Locator, type Page, test } from "@playwright/test";

const fixture = "/featured-work-carousel-test/";
const titles = ["tsumugi", "yoru-note", "窓辺の温度"];
const narrow = { width: 375, height: 800 };
const medium = { width: 800, height: 800 };
const wide = { width: 1200, height: 800 };

function carouselIn(page: Page, below: "sm" | "lg") {
  const section = page.getByRole("region", {
    name: `${below} で切り替わるカルーセル`,
  });
  return {
    section,
    carousel: section.getByRole("group", { name: "注目作品", exact: true }),
    slides: section.locator("[data-featured-work-slide]"),
    indicators: section.getByRole("group", { name: "表示する注目作品を選択" }),
    previous: section.getByRole("button", { name: "前の注目作品を表示" }),
    next: section.getByRole("button", { name: "次の注目作品を表示" }),
  };
}

async function expectSelected(
  indicators: Locator,
  slides: Locator,
  index: number,
) {
  for (const [i, title] of titles.entries()) {
    const button = indicators.getByRole("button", { name: title, exact: true });
    if (i === index) {
      await expect(button).toHaveAttribute("aria-disabled", "true");
      await expect(slides.nth(i)).toHaveJSProperty("inert", false);
    } else {
      await expect(button).not.toHaveAttribute("aria-disabled");
      await expect(slides.nth(i)).toHaveJSProperty("inert", true);
    }
  }
}

test("カルーセルの幅では、カルーセルとスライドの意味付けを持つ", async ({
  page,
}) => {
  await page.setViewportSize(narrow);
  await page.goto(fixture);
  const { section, carousel, slides } = carouselIn(page, "sm");

  await expect(carousel).toHaveAttribute("aria-roledescription", "カルーセル");
  await expect(slides).toHaveCount(3);
  for (const [i, title] of titles.entries()) {
    await expect(slides.nth(i)).toHaveAttribute("role", "group");
    await expect(slides.nth(i)).toHaveAttribute(
      "aria-roledescription",
      "スライド",
    );
    await expect(slides.nth(i)).toHaveAttribute("aria-label", title);
  }
  await expect(
    section.locator("[data-featured-work-carousel-track]"),
  ).toHaveAttribute("aria-live", "polite");
});

test("インジケーターのボタンで移動し、画面外のスライドは操作できない", async ({
  page,
}) => {
  await page.setViewportSize(narrow);
  await page.goto(fixture);
  const { indicators, slides } = carouselIn(page, "sm");

  await expectSelected(indicators, slides, 0);
  await indicators.getByRole("button", { name: titles[2] }).click();
  await expectSelected(indicators, slides, 2);
  await indicators.getByRole("button", { name: titles[1] }).click();
  await expectSelected(indicators, slides, 1);
});

test("前後ボタンで移動し、端からはループする", async ({ page }) => {
  await page.setViewportSize(narrow);
  await page.goto(fixture);
  const { section, indicators, slides, previous, next } = carouselIn(
    page,
    "sm",
  );

  // 前後ボタンはふだん隠れていて、カルーセル内にキーボードのフォーカスがあると出る
  await expect(previous).toBeHidden();
  await section.getByRole("link").first().focus();
  // visibility の transition のため、フォーカスが入った直後のフレームではまだ hidden で、
  // その間に Tab を押すとボタンが飛ばされる。出たのを確かめてから Tab を押す
  await expect(previous).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(previous).toBeFocused();

  await page.keyboard.press("Enter");
  await expectSelected(indicators, slides, 2);

  await page.keyboard.press("Tab");
  await expect(next).toBeFocused();
  await page.keyboard.press("Enter");
  await expectSelected(indicators, slides, 0);
  await page.keyboard.press("Enter");
  await expectSelected(indicators, slides, 1);
});

test("ゴーストはスライドとして数えない", async ({ page }) => {
  await page.setViewportSize(narrow);
  await page.goto(fixture);
  const { section, indicators, slides } = carouselIn(page, "lg");

  await expect(section.locator("[data-ghost]")).toHaveCount(1);
  await expect(slides).toHaveCount(3);
  await expect(indicators.getByRole("button")).toHaveCount(3);
  await expect(section.locator("[data-ghost]")).not.toHaveAttribute("role");

  // 最後のスライドの次は、ゴーストではなく最初のスライドになる
  // （前後ボタンの出し方は前のテストで確かめたので、ここではクリックを直接送る）
  await indicators.getByRole("button", { name: titles[2] }).click();
  await expectSelected(indicators, slides, 2);
  await section
    .getByRole("button", { name: "次の注目作品を表示", includeHidden: true })
    .dispatchEvent("click");
  await expectSelected(indicators, slides, 0);
});

test("幅を変えると、カルーセルとしての意味付けとボタンを付け外しする", async ({
  page,
}) => {
  await page.setViewportSize(narrow);
  await page.goto(fixture);
  const sm = carouselIn(page, "sm");
  const lg = carouselIn(page, "lg");

  // 画面外のスライドを作っておき、グリッドに戻ったときに inert が外れることを確かめる
  await sm.indicators.getByRole("button", { name: titles[1] }).click();
  await expectSelected(sm.indicators, sm.slides, 1);

  await page.setViewportSize(medium);
  await expect(sm.carousel).toHaveCount(0);
  await expect(sm.indicators).toBeHidden();
  await expect(sm.previous).toBeHidden();
  await expect(sm.next).toBeHidden();
  await expect(
    sm.section.locator("[data-featured-work-carousel-track]"),
  ).not.toHaveAttribute("aria-live");
  for (let i = 0; i < titles.length; i += 1) {
    await expect(sm.slides.nth(i)).not.toHaveAttribute("role");
    await expect(sm.slides.nth(i)).not.toHaveAttribute("aria-roledescription");
    await expect(sm.slides.nth(i)).not.toHaveAttribute("aria-label");
    await expect(sm.slides.nth(i)).toHaveJSProperty("inert", false);
    await expect(sm.slides.nth(i)).toBeVisible();
  }
  await expect(lg.carousel).toBeVisible();
  await expect(lg.indicators).toBeVisible();

  await page.setViewportSize(wide);
  await expect(lg.carousel).toHaveCount(0);
  await expect(lg.indicators).toBeHidden();
  await expect(lg.slides.nth(2)).toHaveJSProperty("inert", false);

  await page.setViewportSize(narrow);
  await expect(sm.carousel).toBeVisible();
  await expect(sm.indicators).toBeVisible();
  await expect(sm.slides.nth(0)).toHaveAttribute("aria-label", titles[0]);
  await expect(lg.carousel).toBeVisible();
});

test("Works 一覧では、lg より狭い幅で注目作品がカルーセルになる", async ({
  page,
}) => {
  await page.setViewportSize(narrow);
  await page.goto("/works/");
  const featured = page.getByRole("region", { name: "FEATURED" });
  await expect(
    featured.getByRole("group", { name: "注目作品", exact: true }),
  ).toHaveAttribute("aria-roledescription", "カルーセル");
  await expect(
    featured.getByRole("button", {
      name: "次の注目作品を表示",
      includeHidden: true,
    }),
  ).toBeAttached();
});

test("トップでは、sm より狭い幅で注目作品がカルーセルになる", async ({
  page,
}) => {
  await page.setViewportSize(narrow);
  await page.goto("/");
  const works = page.getByRole("region", { name: "WORKS" });
  await expect(
    works.getByRole("group", { name: "注目作品", exact: true }),
  ).toHaveAttribute("aria-roledescription", "カルーセル");
  await expect(
    works.getByRole("button", {
      name: "次の注目作品を表示",
      includeHidden: true,
    }),
  ).toBeAttached();
});
