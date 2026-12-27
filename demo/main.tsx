import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@ballchinian/ui/styles.css";
import { Demo } from "./demo";
import "./theme.css";

const root = document.getElementById("root");
if (!root) throw new Error("The page has no #root element.");

createRoot(root).render(
  <StrictMode>
    <Demo />
  </StrictMode>,
);
