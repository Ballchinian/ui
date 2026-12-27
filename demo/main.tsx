import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createMemoryRouter, RouterProvider } from "react-router";
import "@ballchinian/ui/styles.css";
import { Demo } from "./demo";
import { saveName } from "./examples/save-name";
import "./theme.css";

const root = document.getElementById("root");
if (!root) throw new Error("The page has no #root element.");

const router = createMemoryRouter([
  {
    path: "/",
    element: <Demo />,
    action: async ({ request }) =>
      (await saveName(await request.formData())) ?? null,
  },
]);

createRoot(root).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);
