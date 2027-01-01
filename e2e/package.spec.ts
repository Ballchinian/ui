import { expect, test } from "@playwright/test";
import { testSiteUrl } from "./support/sites.ts";

const heading = "The package loaded";
const components = [
  "Badge",
  "Button",
  "ButtonLink",
  "ButtonRow",
  "CapsLabel",
  "Card",
  "Checkbox",
  "CheckboxGroup",
  "Choice",
  "ChoiceGroup",
  "Dialog",
  "Fold",
  "FormError",
  "HiddenText",
  "Message",
  "NewTabLink",
  "QuietText",
  "Select",
  "SkipLink",
  "TextField",
];

test("a site that uses the packed package renders on its server", async ({
  request,
}) => {
  const response = await request.get(testSiteUrl);

  expect(response.status()).toBe(200);
  const html = await response.text();
  for (const text of [heading, ...components]) expect(html).toContain(text);
});

test("a site that uses the packed package starts in the browser without errors", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });

  await page.goto(testSiteUrl, { waitUntil: "networkidle" });

  await expect(page.getByRole("heading", { name: heading })).toBeVisible();
  expect(errors).toEqual([]);
});

test("a site's own styles for buttons, links and text do not change the library's", async ({
  page,
}) => {
  await page.goto(testSiteUrl);
  await expect(page.getByRole("dialog")).toBeVisible();
  const parts = page.locator("[class^=ui-], .ui-select option");
  const readStyles = () =>
    parts.evaluateAll((elements) =>
      elements.map((element) => ({
        part: element.className,
        style: [...getComputedStyle(element)].map(
          (name) =>
            `${name}: ${getComputedStyle(element).getPropertyValue(name)}`,
        ),
      })),
    );
  const clashing = await readStyles();
  await page.locator("#clashing").evaluate((style) => style.remove());

  expect(clashing.length).toBeGreaterThan(0);
  expect(clashing).toEqual(await readStyles());
});
