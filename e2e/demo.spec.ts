import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";
import { demoUrl } from "./support/sites.ts";

const standards = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const screens = [
  { device: "phone", size: { width: 320, height: 640 } },
  { device: "desktop", size: { width: 1280, height: 800 } },
];

async function showEveryError(page: Page) {
  const fields = page.getByRole("region", { name: /^(TextField|Select)$/ });
  for (const region of await fields.all()) {
    await region.getByRole("button", { name: "Show an error" }).click();
  }
  await expect(page.getByText("That name is taken.")).toBeVisible();
  await expect(page.getByText("That size is sold out.")).toBeVisible();
}

async function findProblems(page: Page) {
  const { violations, incomplete } = await new AxeBuilder({ page })
    .withTags(standards)
    .analyze();
  // Axe only calls text in the colour of its background "incomplete".
  const invisible = incomplete.flatMap(({ nodes }) =>
    nodes.filter(({ any }) =>
      any.some(({ data }) => data?.messageKey === "equalRatio"),
    ),
  );
  return [...violations, ...invisible];
}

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
      await showEveryError(page);

      expect(await findProblems(page)).toEqual([]);
      expect(await pageWidth(page)).toBeLessThanOrEqual(size.width);
    });

    test(`an open Select meets WCAG 2.2 AA on a ${colorScheme} ${device}`, async ({
      page,
    }) => {
      await page.setViewportSize(size);
      await page.emulateMedia({ colorScheme });
      await page.goto(demoUrl);
      await page.getByRole("button", { name: "Nothing chosen" }).press("Enter");
      await expect(page.getByRole("option", { name: "Small" })).toBeFocused();

      expect(await findProblems(page)).toEqual([]);
    });
  }
}
