import { readdirSync, readFileSync } from "node:fs";

const folder = ".changeset";
const styles = /^["']@ethannewiss\/ui["']:/m;
const components = /^["']@ethannewiss\/ui-react["']:/m;

const incomplete = readdirSync(folder)
  .filter((file) => file.endsWith(".md"))
  .filter((file) => {
    const changeset = readFileSync(`${folder}/${file}`, "utf8");
    return styles.test(changeset) && !components.test(changeset);
  });

if (incomplete.length > 0) {
  console.error(
    `${incomplete.join(", ")}: ui-react carries a copy of the styles in ui, so name it too. Use "none" if the change does not reach it.`,
  );
  process.exitCode = 1;
}
