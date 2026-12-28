import { defineConfig, devices } from "@playwright/test";
import { demoUrl, testSiteUrl } from "./e2e/support/sites.ts";

const isCI = Boolean(process.env.CI);

export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  forbidOnly: isCI,
  reporter: isCI ? [["github"], ["html", { open: "never" }]] : "list",
  use: { trace: "retain-on-failure" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: [
    {
      command: `npm run start:demo -- --port ${new URL(demoUrl).port} --strictPort`,
      url: demoUrl,
    },
    {
      command: "npm run start:test-site",
      url: testSiteUrl,
      env: { PORT: new URL(testSiteUrl).port },
    },
  ],
});
