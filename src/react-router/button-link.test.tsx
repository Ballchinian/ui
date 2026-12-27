import { ButtonLink } from "@ballchinian/ui/react-router";
import { MemoryRouter, Route, Routes } from "react-router";
import { expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";

test("a ButtonLink is a link to its address, with the same theme hooks as Button", async () => {
  await render(
    <MemoryRouter>
      <ButtonLink to="/albums?year=2024#may">Albums</ButtonLink>
      <ButtonLink to="/new" variant="secondary">
        New
      </ButtonLink>
    </MemoryRouter>,
  );
  const albums = page.getByRole("link", { name: "Albums" });
  const added = page.getByRole("link", { name: "New" });

  await expect.element(albums).toHaveAttribute("href", "/albums?year=2024#may");
  await expect.element(albums).toHaveClass("ui-button");
  await expect.element(albums).toHaveAttribute("data-variant", "primary");
  await expect.element(added).toHaveClass("ui-button");
  await expect.element(added).toHaveAttribute("data-variant", "secondary");
});

test.each([
  { how: "Enter", follow: () => userEvent.keyboard("{Enter}") },
  {
    how: "a click",
    follow: () => page.getByRole("link", { name: "Albums" }).click(),
  },
])(
  "$how on a ButtonLink opens the page inside the app, keeping the rest of the page",
  async ({ follow }) => {
    await render(
      <MemoryRouter>
        <input aria-label="Notes" />
        <Routes>
          <Route
            path="/"
            element={<ButtonLink to="/albums">Albums</ButtonLink>}
          />
          <Route path="/albums" element={<h1>All albums</h1>} />
        </Routes>
      </MemoryRouter>,
    );
    const notes = page.getByRole("textbox", { name: "Notes" });
    await notes.fill("kept");
    await userEvent.tab();
    await expect
      .element(page.getByRole("link", { name: "Albums" }))
      .toHaveFocus();

    await follow();
    await expect
      .element(page.getByRole("heading", { name: "All albums" }))
      .toBeVisible();
    await expect.element(notes).toHaveValue("kept");
  },
);
