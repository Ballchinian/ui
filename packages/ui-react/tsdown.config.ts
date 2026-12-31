import { defineConfig } from "tsdown";

export default defineConfig({
  entry: ["src/index.ts", "src/react-router/index.ts"],
  platform: "browser",
  unbundle: true,
  copy: [
    { from: "../ui/src/*.css" },
    { from: "../ui/src/components/*.css", to: "dist/components" },
  ],
});
