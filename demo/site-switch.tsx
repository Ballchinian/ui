import { type ChangeEvent, useState } from "react";
import memory from "./sites/memory.css?inline";
import portfolio from "./sites/portfolio.css?inline";
import secretSanta from "./sites/secret-santa.css?inline";

const sites = new Map([
  ["memory", memory],
  ["secret-santa", secretSanta],
  ["portfolio", portfolio],
]);

export function SiteSwitch() {
  const [site, setSite] = useState(siteInAddress);

  function handleChange({ target }: ChangeEvent<HTMLSelectElement>) {
    setSite(target.value);
    history.replaceState(null, "", `?site=${target.value}`);
  }

  return (
    <label>
      Site{" "}
      <select value={site} onChange={handleChange}>
        {[...sites.keys()].map((name) => (
          <option key={name}>{name}</option>
        ))}
      </select>
      <style>{sites.get(site)}</style>
    </label>
  );
}

function siteInAddress() {
  const site = new URLSearchParams(location.search).get("site");
  return site && sites.has(site) ? site : "memory";
}
