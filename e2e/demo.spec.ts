import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";
import { demoUrl } from "./support/sites.ts";

const standards = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const screens = [
  { device: "phone", size: { width: 320, height: 640 } },
  { device: "desktop", size: { width: 1280, height: 800 } },
];

function pageWidth(page: Page) {
  return page.evaluate(() => document.documentElement.scrollWidth);
}

for (const { device, size } of screens) {
  for (const colorScheme of ["light", "dark"] as const) {
    test(`the demo page meets WCAG 2.2 AA and fits a ${colorScheme} ${device}`, async ({
      page,
    }) => {
      await page.setViewportSize(size);
      await page.emulateMedia({ colorScheme });
      await page.goto(demoUrl);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

      const { violations } = await new AxeBuilder({ page })
        .withTags(standards)
        .analyze();

      expect(violations).toEqual([]);
      expect(await pageWidth(page)).toBeLessThanOrEqual(size.width);
    });
  }
}
