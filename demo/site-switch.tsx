import { type ChangeEvent, useState } from "react";
import { siteInAddress, sites } from "./sites/sites";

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
