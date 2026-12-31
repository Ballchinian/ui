import { Button } from "@ethannewiss/ui-react";
import { ButtonLink } from "@ethannewiss/ui-react/react-router";
import "@ethannewiss/ui-react/styles.css";
import { MemoryRouter } from "react-router";
import { expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";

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
