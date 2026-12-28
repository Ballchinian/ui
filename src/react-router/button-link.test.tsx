import { Button } from "@ethannewiss/ui";
import { ButtonLink } from "@ethannewiss/ui/react-router";
import "@ethannewiss/ui/styles.css";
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
      <ButtonLink to="/" variant="quiet" fullWidth>
        Back
      </ButtonLink>
    </MemoryRouter>,
  );
  const albums = page.getByRole("link", { name: "Albums" });
  const added = page.getByRole("link", { name: "New" });
  const back = page.getByRole("link", { name: "Back" });

  await expect.element(albums).toHaveAttribute("href", "/albums?year=2024#may");
  await expect.element(albums).toHaveClass("ui-button");
  await expect.element(albums).toHaveAttribute("data-variant", "primary");
  await expect.element(added).toHaveClass("ui-button");
  await expect.element(added).toHaveAttribute("data-variant", "secondary");
  await expect.element(back).toHaveAttribute("data-variant", "quiet");
  await expect.element(back).toHaveAttribute("data-full-width");
  await expect.element(albums).not.toHaveAttribute("data-full-width");
});

async function lookWhenFocused(role: "button" | "link") {
  await userEvent.tab();
  const control = page.getByRole(role, { name: "Albums" });
  await expect.element(control).toHaveFocus();
  const style = getComputedStyle(control.element());
  return {
    height: style.height,
    padding: style.padding,
    corners: style.borderRadius,
    font: style.font,
    underline: style.textDecorationLine,
    text: style.color,
    fill: style.backgroundColor,
    outline: style.outline,
    ring: style.boxShadow,
  };
}

test.each(["primary", "secondary", "quiet"] as const)(
  "a focused %s ButtonLink looks the same as a Button",
  async (variant) => {
    await render(
      <MemoryRouter>
        <Button variant={variant}>Albums</Button>
        <ButtonLink to="/albums" variant={variant}>
          Albums
        </ButtonLink>
      </MemoryRouter>,
    );

    const button = await lookWhenFocused("button");
    expect(await lookWhenFocused("link")).toEqual(button);
  },
);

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
