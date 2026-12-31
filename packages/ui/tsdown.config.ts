import { readFile, writeFile } from "node:fs/promises";
import { defineConfig } from "tsdown";

export default defineConfig({
  entry: "src/forms.ts",
  platform: "browser",
  dts: false,
  hooks: { "build:done": joinStyles },
});

// Sites without a build step would otherwise load one file after another.
async function joinStyles() {
  const source = new URL("src/styles.css", import.meta.url);
  const styles = await readFile(source, "utf8");
  const paths = [...styles.matchAll(/@import url\("(.+)"\);/g)];
  const files = await Promise.all(
    paths.map(([, path = ""]) => readFile(new URL(path, source), "utf8")),
  );
  await writeFile(
    new URL("dist/styles.css", import.meta.url),
    files.join("\n"),
  );
}
