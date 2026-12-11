import { expect, test } from "@playwright/test";

const contactHref = "mailto:contact@sakanana.me";
const pages = ["/", "/about/"];

test.describe("連絡先メール", () => {
  for (const path of pages) {
    test(`${path} ではページ内にあり、ヘッダーとドロワーには出さない`, async ({
      page,
    }) => {
      await page.goto(path);
      const contactLinks = (scope: string) =>
        page.locator(`${scope} a[href="${contactHref}"]`);

      await expect(contactLinks("body")).not.toHaveCount(0);
      await expect(contactLinks("[data-site-header]")).toHaveCount(0);
      await expect(contactLinks("#mobile-menu")).toHaveCount(0);
    });
  }
});
