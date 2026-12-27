import { expect, test } from "@playwright/test";
import { testSiteUrl } from "./support/sites.ts";

const heading = "The package loaded";
const components = ["Button", "ButtonLink", "FormError", "TextField", "Select"];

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
  await expect(page.getByRole("button", { name: "Button" })).toHaveCSS(
    "display",
    "inline-flex",
  );
  expect(errors).toEqual([]);
});
