import { Button, Form, SubmitButton } from "@ethannewiss/ui";
import "@ethannewiss/ui/styles.css";
import "../../demo/sites/memory.css";
import { expect, test } from "vitest";
import { page } from "vitest/browser";
import { render } from "vitest-browser-react";

test("each variant looks different, and primary is the default", async () => {
  await render(
    <>
      <Button>Default</Button>
      <Button variant="primary">Primary</Button>
      <Button variant="secondary">Secondary</Button>
      <Button variant="quiet">Quiet</Button>
    </>,
  );
  const lookOf = (name: string) => {
    const button = page.getByRole("button", { name, exact: true }).element();
    return getComputedStyle(button).backgroundColor;
  };

  const looks = ["Primary", "Secondary", "Quiet"].map(lookOf);
  expect(new Set(looks).size).toBe(3);
  expect(lookOf("Default")).toBe(lookOf("Primary"));
});

test.each([
  { place: "a page", Container: "div" as const },
  { place: "a Form", Container: Form },
])(
  "in $place a button is as wide as its text, or fills it when fullWidth",
  async ({ Container }) => {
    await render(
      <div style={{ width: 320 }}>
        <Container>
          <Button>Plain</Button>
          <SubmitButton>Send</SubmitButton>
          <Button fullWidth>Wide</Button>
          <SubmitButton fullWidth>Publish</SubmitButton>
        </Container>
      </div>,
    );
    const button = (name: string) =>
      page.getByRole("button", { name }).element();
    const widthOf = (box: Element | Range) => box.getBoundingClientRect().width;

    for (const fitted of [button("Plain"), button("Send")]) {
      const text = document.createRange();
      text.selectNodeContents(fitted);
      expect(widthOf(fitted)).toBeCloseTo(widthOf(text) + 48, 0);
    }
    for (const full of [button("Wide"), button("Publish")]) {
      expect(widthOf(full)).toBe(320);
    }
  },
);
