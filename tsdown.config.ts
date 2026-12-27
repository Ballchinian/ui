import { defineConfig } from "tsdown";

export default defineConfig({
  entry: ["src/index.ts", "src/react-router/index.ts"],
  platform: "browser",
  unbundle: true,
  copy: [{ from: "src/**/*.css", flatten: false }],
});
