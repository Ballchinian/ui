import { ChoiceButton, ChoiceRow } from "@ethannewiss/ui-react";
import { ChoiceLink } from "@ethannewiss/ui-react/react-router";
import "@ethannewiss/ui-react/styles.css";
import { MemoryRouter } from "react-router";
import { expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";

async function lookWhenFocused(role: "button" | "link") {
  await userEvent.tab();
  const control = page.getByRole(role, { name: /Newest/ });
  await expect.element(control).toHaveFocus();
  const style = getComputedStyle(control.element());
  return {
    height: style.height,
    padding: style.padding,
    font: style.font,
    underline: style.textDecorationLine,
    text: style.color,
    fill: style.backgroundColor,
    border: style.border,
    ring: style.boxShadow,
    mark: getComputedStyle(control.element(), "::before").content,
  };
}

test.each([
  { variant: undefined, isPicked: false },
  { variant: undefined, isPicked: true },
  { variant: "outline", isPicked: false },
  { variant: "outline", isPicked: true },
] as const)(
  "a ChoiceLink looks the same as a ChoiceButton, with $variant and picked: $isPicked",
  async ({ variant, isPicked }) => {
    await render(
      <MemoryRouter>
        <ChoiceRow variant={variant}>
          <ChoiceButton isSelected={isPicked}>Newest</ChoiceButton>
          <ChoiceLink isCurrent={isPicked} to="/new">
            Newest
          </ChoiceLink>
        </ChoiceRow>
      </MemoryRouter>,
    );

    // An earlier test can leave the mouse over the button, which tints it.
    await userEvent.hover(document.documentElement, {
      position: { x: 0, y: 0 },
    });
    const button = await lookWhenFocused("button");
    expect(await lookWhenFocused("link")).toEqual(button);
  },
);
