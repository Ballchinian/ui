import { Form, SubmitButton, TextField } from "@ethannewiss/ui-react";
import "@ethannewiss/ui-react/styles.css";
import "../../../../demo/sites/memory.css";
import { cloneElement } from "react";
import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { email, OrderForm, publish, save, sendTo, size } from "../test-support";

const filled = { email: "a@b.com", size: "s", intent: "save" };

test("a form with server errors can be sent again and again with nothing changed", async () => {
  const send = vi.fn();
  const errors = {
    form: "Not saved",
    fields: { email: ["Already used"], size: ["Sold out"] },
  };
  await render(<OrderForm onSubmit={sendTo(send)} errors={errors} />);

  await save.click();
  await save.click();
  expect(send.mock.calls).toEqual([[filled], [filled]]);
  await expect.element(email).toHaveAccessibleDescription(/Already used/);
  await expect.element(size).toHaveAccessibleDescription(/Sold out/);
});

test.each([
  { field: "TextField", name: "email", start: { startEmail: "" } },
  { field: "Select", name: "size", start: { startSize: null } },
])(
  "an empty required $field is left to the server only while its server error shows",
  async ({ name, start }) => {
    const send = vi.fn();
    const control = name === "email" ? email : size;
    const fields = { [name]: ["Not allowed"] };
    const form = <OrderForm {...start} onSubmit={sendTo(send)} />;
    const { rerender } = await render(
      cloneElement(form, { errors: { fields } }),
    );
    await expect.element(control).toHaveAccessibleDescription(/Not allowed/);

    await save.click();
    expect(send).toHaveBeenCalledTimes(1);

    await rerender(form);
    await expect
      .element(control)
      .not.toHaveAccessibleDescription(/Not allowed/);
    await save.click();
    await expect.element(control).toHaveFocus();
    expect(send).toHaveBeenCalledTimes(1);
  },
);

test("a server error on one field leaves the browser's checks on for the others", async () => {
  const send = vi.fn();
  const errors = { fields: { email: ["Already used"] } };
  await render(
    <OrderForm startSize={null} onSubmit={sendTo(send)} errors={errors} />,
  );
  await expect.element(email).toHaveAccessibleDescription(/Already used/);

  await save.click();
  await expect.element(size).toHaveFocus();
  await expect.element(size).toHaveAccessibleDescription(/\S/);
  expect(send).not.toHaveBeenCalled();
});

test("a pending form ignores its button and Enter in a field, until it is no longer pending", async () => {
  const send = vi.fn(sendTo(vi.fn()));
  const { rerender } = await render(<OrderForm onSubmit={send} isPending />);

  await save.click({ force: true });
  await email.click();
  await userEvent.keyboard("{Enter}");
  expect(send).not.toHaveBeenCalled();

  await rerender(<OrderForm onSubmit={send} isPending={false} />);
  await userEvent.keyboard("{Enter}");
  expect(send).toHaveBeenCalledTimes(1);
  await save.click();
  expect(send).toHaveBeenCalledTimes(2);
});

test("SubmitButton keeps focus while the form is sent, so Enter works again afterwards", async () => {
  const send = vi.fn();
  const onSubmit = sendTo(send);
  const { rerender } = await render(<OrderForm onSubmit={onSubmit} />);
  await publish.click();
  expect(send).toHaveBeenCalledTimes(1);

  await rerender(<OrderForm onSubmit={onSubmit} isPending />);
  await expect.element(publish).toHaveAttribute("data-sending");
  await userEvent.keyboard("{Enter}");
  await expect.element(publish).toHaveFocus();
  expect(send).toHaveBeenCalledTimes(1);

  await rerender(<OrderForm onSubmit={onSubmit} />);
  await userEvent.keyboard("{Enter}");
  expect(send).toHaveBeenCalledTimes(2);
  expect(send).toHaveBeenLastCalledWith({ ...filled, intent: "publish" });
});

test("an empty form moves focus to its first field, then to the menu after it", async () => {
  const send = vi.fn();
  await render(
    <OrderForm startEmail="" startSize={null} onSubmit={sendTo(send)} />,
  );
  await save.click();
  await expect.element(email).toHaveFocus();
  await expect.element(size).toHaveAccessibleDescription(/\S/);

  await userEvent.type(email, "a@b.com");
  await save.click();
  await expect.element(size).toHaveFocus();

  await size.selectOptions("Small");
  await expect.element(size).not.toHaveAccessibleDescription(/\S/);
  await save.click();
  expect(send).toHaveBeenCalledExactlyOnceWith(filled);
});

const story = page.getByRole("textbox", { name: "Story" });

function StoryForm({ send }: { send: (fields: object) => void }) {
  return (
    <Form onSubmit={sendTo(send)}>
      <TextField
        label="Story"
        name="story"
        isRequired
        validate={(text) => (text === "short" ? "Write some more." : true)}
      />
      <SubmitButton>Save</SubmitButton>
    </Form>
  );
}

test("one click sends a corrected form, though its error message goes and the button moves", async () => {
  const send = vi.fn();
  await render(<StoryForm send={send} />);
  await save.click();
  await expect.element(story).toHaveAccessibleDescription(/\S/);

  await userEvent.type(story, "Once upon a time");
  await save.click();
  expect(send).toHaveBeenCalledExactlyOnceWith({ story: "Once upon a time" });
  await expect.element(story).not.toHaveAccessibleDescription(/\S/);
});

test("one click checks the form and moves to the problem, though an error message appears and the button moves", async () => {
  const send = vi.fn();
  await render(<StoryForm send={send} />);
  await userEvent.type(story, "short");
  await save.click();
  await expect.element(story).toHaveAccessibleDescription(/some more/);
  await expect.element(story).toHaveFocus();
  expect(send).not.toHaveBeenCalled();
});
