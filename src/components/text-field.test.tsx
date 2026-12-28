import { TextField } from "@ethannewiss/ui";
import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { sendTo } from "../test-support";

test.each([
  { kind: "single-line", multiline: false },
  { kind: "multi-line", multiline: true },
])(
  "the label names a $kind input and the description describes it",
  async ({ multiline }) => {
    await render(
      <TextField
        label="Title"
        description="Keep it short"
        multiline={multiline}
      />,
    );
    const input = page.getByRole("textbox", { name: "Title" });

    await expect.element(input).toHaveAccessibleDescription("Keep it short");
    await expect.element(page.getByText("Keep it short")).toBeVisible();
  },
);

test("a form sends what was typed under the field's name, and an untouched field as empty", async () => {
  const send = vi.fn();
  await render(
    <form onSubmit={sendTo(send)}>
      <TextField label="Title" name="title" />
      <TextField label="Place" name="place" />
      <button type="submit">Send</button>
    </form>,
  );

  await userEvent.type(page.getByRole("textbox", { name: "Title" }), "Day 1");
  await page.getByRole("button", { name: "Send" }).click();
  expect(send).toHaveBeenCalledExactlyOnceWith({ title: "Day 1", place: "" });
});

test("in a multi-line field Enter starts a new line, which is sent with the text", async () => {
  const send = vi.fn();
  await render(
    <form onSubmit={sendTo(send)}>
      <TextField label="Story" name="story" multiline />
      <button type="submit">Send</button>
    </form>,
  );

  const story = page.getByRole("textbox", { name: "Story" });
  await userEvent.type(story, "one{Enter}two");
  expect(send).not.toHaveBeenCalled();
  await page.getByRole("button", { name: "Send" }).click();
  expect(send).toHaveBeenCalledExactlyOnceWith({ story: "one\ntwo" });
});

test("type, autoComplete, inputMode and defaultValue reach the input", async () => {
  await render(
    <TextField
      label="Email"
      type="email"
      autoComplete="email"
      inputMode="email"
      defaultValue="me@example.com"
    />,
  );
  const input = page.getByRole("textbox", { name: "Email" });

  await expect.element(input).toHaveAttribute("type", "email");
  await expect.element(input).toHaveAttribute("autocomplete", "email");
  await expect.element(input).toHaveAttribute("inputmode", "email");
  await expect.element(input).toHaveValue("me@example.com");
});

test("autoComplete, inputMode and defaultValue reach a multi-line input", async () => {
  await render(
    <TextField
      label="Address"
      multiline
      autoComplete="street-address"
      inputMode="text"
      defaultValue={"1 High St\nLeeds"}
    />,
  );
  const input = page.getByRole("textbox", { name: "Address" });

  await expect.element(input).toHaveAttribute("autocomplete", "street-address");
  await expect.element(input).toHaveAttribute("inputmode", "text");
  await expect.element(input).toHaveValue("1 High St\nLeeds");
});

test.each([
  { kind: "single-line", multiline: false },
  { kind: "multi-line", multiline: true },
])(
  "autoFocus puts the cursor in a $kind field, not the one before it",
  async ({ multiline }) => {
    await render(
      <>
        <TextField label="First" />
        <TextField label="Second" autoFocus multiline={multiline} />
      </>,
    );
    await expect
      .element(page.getByRole("textbox", { name: "Second" }))
      .toHaveFocus();
  },
);
