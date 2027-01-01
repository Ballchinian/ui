import AxeBuilder from "@axe-core/playwright";
import { expect, type Locator, type Page, test } from "@playwright/test";
import { demoUrl } from "./support/sites.ts";

const standards = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const tallEnoughForEverything = { width: 800, height: 7000 };
const narrowestPhone = { width: 320, height: 640 };
// The sites with one look get the opposite device, which they must ignore.
const looks = [
  { site: "memory", colorScheme: "light" },
  { site: "memory", colorScheme: "dark" },
  { site: "secret-santa", colorScheme: "dark" },
  { site: "portfolio", colorScheme: "light" },
] as const;

async function showEveryError(page: Page) {
  const fields = page.getByRole("region", { name: /^(TextField|Select)$/ });
  for (const region of await fields.all()) {
    await region.getByRole("button", { name: "Show an error" }).click();
  }
  await page.getByRole("button", { name: "Show the errors" }).click();
  await expect(page.getByText("Pick at least one day.")).toBeVisible();
  await expect(page.getByText("That name is taken.")).toBeVisible();
  await expect(page.getByText("That size is sold out.")).toBeVisible();
}

async function findProblems(page: Page) {
  const moving = () => page.evaluate(() => document.getAnimations().length);
  await expect.poll(moving).toBe(0);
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

async function pictureAround(control: Locator) {
  const box = await control.boundingBox();
  if (!box) throw new Error("The control is not on the page");
  const margin = 6;
  return control.page().screenshot({
    clip: {
      x: box.x - margin,
      y: box.y - margin,
      width: box.width + 2 * margin,
      height: box.height + 2 * margin,
    },
  });
}

async function findProblemsInPopUp(page: Page) {
  await page.getByRole("button", { name: "Cancel film night" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  return findProblems(page);
}

function pageWidth(page: Page) {
  return page.evaluate(() => document.documentElement.scrollWidth);
}

for (const { site, colorScheme } of looks) {
  test(`${site} meets WCAG 2.2 AA on a ${colorScheme} phone`, async ({
    page,
  }) => {
    await page.setViewportSize(narrowestPhone);
    await page.emulateMedia({ colorScheme });
    await page.goto(`${demoUrl}/?site=${site}`);
    await showEveryError(page);
    expect(await findProblems(page)).toEqual([]);
    expect(await pageWidth(page)).toBeLessThanOrEqual(narrowestPhone.width);
    expect(await findProblemsInPopUp(page)).toEqual([]);
  });
}

for (const { site, colorScheme } of looks) {
  test(`plain HTML meets WCAG 2.2 AA in ${site} on a ${colorScheme} phone`, async ({
    page,
  }) => {
    await page.setViewportSize(narrowestPhone);
    await page.emulateMedia({ colorScheme });
    await page.goto(`${demoUrl}/plain/?site=${site}`);
    await page.getByRole("button", { name: "Send", exact: true }).click();
    await expect(page.getByLabel("Email")).toBeFocused();
    expect(await findProblems(page)).toEqual([]);
    expect(await pageWidth(page)).toBeLessThanOrEqual(narrowestPhone.width);
    expect(await findProblemsInPopUp(page)).toEqual([]);
  });
}

test("a dark card on a light page uses the site's dark colours", async ({
  page,
}) => {
  const lightRed = "rgb(255, 163, 156)";
  const forest = "rgb(27, 61, 54)";
  await page.goto(`${demoUrl}/?site=secret-santa`);
  const card = page.getByRole("region", { name: "Dark Card" });

  await expect(card.locator(".ui-dark")).toHaveCSS("background-color", forest);
  await expect(card.getByRole("alert")).toHaveCSS("color", lightRed);
});

for (const forcedColors of ["none", "active"] as const) {
  for (const name of ["Send me reminders", "Maybe"]) {
    test(`"${name}" looks picked with forced colors ${forcedColors}`, async ({
      page,
    }) => {
      await page.setViewportSize(tallEnoughForEverything);
      await page.emulateMedia({ forcedColors });
      await page.goto(demoUrl);
      const label = page.getByText(name);
      await label.hover();
      const empty = await pictureAround(label);
      await label.click();
      await expect(page.getByLabel(name)).toBeChecked();
      expect((await pictureAround(label)).equals(empty)).toBe(false);
    });
  }

  test(`keyboard focus is visible with forced colors ${forcedColors}`, async ({
    page,
  }) => {
    await page.setViewportSize(tallEnoughForEverything);
    await page.emulateMedia({ forcedColors });
    await page.goto(demoUrl);
    const card = page.getByRole("region", { name: "Dark Card" });
    const controls = [
      page.getByRole("link", { name: "Primary link" }),
      card.getByRole("button", { name: "Create" }),
      card.getByRole("textbox"),
      card.getByRole("combobox"),
      card.getByRole("checkbox"),
      page.getByRole("link", { name: "The project page" }),
      page.getByText("How voting works"),
    ];

    for (const control of controls) {
      const before = await pictureAround(control);
      await control.focus();
      await page.keyboard.press("Shift+Tab");
      await page.keyboard.press("Tab");
      await expect(control).toBeFocused();
      const focused = await pictureAround(control);
      expect(focused.equals(before)).toBe(false);
    }
  });
}
