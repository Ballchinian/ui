import { Button, Form, SubmitButton } from "@ethannewiss/ui";
import "@ethannewiss/ui/styles.css";
import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { sendTo } from "../test-support";

test("a button runs onPress once each for a click, Enter and Space", async () => {
  const onPress = vi.fn();
  await render(<Button onPress={onPress}>Add photo</Button>);
  const button = page.getByRole("button", { name: "Add photo" });

  await button.click();
  expect(onPress).toHaveBeenCalledTimes(1);
  await userEvent.keyboard("{Enter}");
  expect(onPress).toHaveBeenCalledTimes(2);
  await userEvent.keyboard(" ");
  expect(onPress).toHaveBeenCalledTimes(3);
});

test("a button submits the form around it only when given type submit", async () => {
  const send = vi.fn();
  await render(
    <form onSubmit={sendTo(send)}>
      <Button>Plain</Button>
      <Button type="submit">Send</Button>
    </form>,
  );

  await page.getByRole("button", { name: "Plain" }).click();
  expect(send).not.toHaveBeenCalled();
  await page.getByRole("button", { name: "Send" }).click();
  expect(send).toHaveBeenCalledTimes(1);
});

test("a button can be used until it is disabled, and then not by click or keyboard", async () => {
  const onPress = vi.fn();
  const button = page.getByRole("button", { name: "Save" });
  const { rerender } = await render(<Button onPress={onPress}>Save</Button>);
  await button.click();
  expect(onPress).toHaveBeenCalledTimes(1);

  await rerender(
    <Button isDisabled onPress={onPress}>
      Save
    </Button>,
  );
  await expect.element(button).toBeDisabled();
  await button.click({ force: true });
  await userEvent.tab();
  await userEvent.keyboard("{Enter}");
  expect(onPress).toHaveBeenCalledTimes(1);
});

test("a button has the documented theme hooks and is primary unless told otherwise", async () => {
  await render(
    <>
      <Button>Default</Button>
      <Button variant="primary">Main</Button>
      <Button variant="secondary">Other</Button>
      <Button variant="quiet">Cancel</Button>
      <Form>
        <SubmitButton variant="quiet">Send</SubmitButton>
      </Form>
    </>,
  );

  const expected = {
    Default: "primary",
    Main: "primary",
    Other: "secondary",
    Cancel: "quiet",
    Send: "quiet",
  };
  for (const [name, variant] of Object.entries(expected)) {
    const button = page.getByRole("button", { name });
    await expect.element(button).toHaveClass("ui-button");
    await expect.element(button).toHaveAttribute("data-variant", variant);
  }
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
      expect(fitted.hasAttribute("data-full-width")).toBe(false);
    }
    for (const full of [button("Wide"), button("Publish")]) {
      expect(widthOf(full)).toBe(320);
      expect(full.hasAttribute("data-full-width")).toBe(true);
    }
  },
);
