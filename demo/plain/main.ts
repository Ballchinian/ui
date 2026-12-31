import "@ethannewiss/ui/styles.css";
import "@ethannewiss/ui/forms.js";
import "../demo.css";
import { siteInAddress, sites } from "../sites/sites";

const colours = document.createElement("style");
colours.textContent = sites.get(siteInAddress()) ?? "";
document.head.append(colours);
