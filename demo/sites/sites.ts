import memory from "./memory.css?inline";
import portfolio from "./portfolio.css?inline";
import secretSanta from "./secret-santa.css?inline";

export const sites = new Map([
  ["memory", memory],
  ["secret-santa", secretSanta],
  ["portfolio", portfolio],
]);

export function siteInAddress() {
  const site = new URLSearchParams(location.search).get("site");
  return site && sites.has(site) ? site : "memory";
}
