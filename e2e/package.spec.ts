import { expect, test } from "@playwright/test";
import { testSiteUrl } from "./support/sites.ts";

const heading = "The package loaded";

test("a site that uses the packed package renders on its server", async ({
  request,
}) => {
  const response = await request.get(testSiteUrl);

  expect(response.status()).toBe(200);
  expect(await response.text()).toContain(heading);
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
