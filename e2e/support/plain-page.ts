import type { Page } from "@playwright/test";

export const plainSiteUrl = "http://plain.test";

const files = { "/styles.css": "text/css", "/forms.js": "text/javascript" };

export async function openPlainPage(page: Page, body: string) {
  for (const [path, contentType] of Object.entries(files)) {
    await page.route(`${plainSiteUrl}${path}`, (route) =>
      route.fulfill({ contentType, path: `packages/ui/dist${path}` }),
    );
  }
  await page.route(`${plainSiteUrl}/`, (route) =>
    route.fulfill({
      contentType: "text/html",
      body: `<!doctype html>
        <html lang="en-GB">
          <head>
            <title>Plain page</title>
            <link rel="stylesheet" href="/styles.css">
            <script type="module" src="/forms.js"></script>
          </head>
          <body>${body}</body>
        </html>`,
    }),
  );
  await page.goto(plainSiteUrl);
}
