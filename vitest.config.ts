import react from "@vitejs/plugin-react";
import { playwright } from "@vitest/browser-playwright";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  resolve: { tsconfigPaths: true },
  optimizeDeps: {
    include: ["react-aria-components", "react-router", "react/jsx-dev-runtime"],
  },
  test: {
    include: ["packages/ui-react/src/**/*.test.tsx", "demo/**/*.test.ts"],
    expect: { poll: { timeout: 2000 } },
    browser: {
      enabled: true,
      headless: true,
      provider: playwright(),
      instances: [{ browser: "chromium" }],
      screenshotFailures: false,
    },
  },
});
