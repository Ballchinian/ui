import { Form, SubmitButton, TextField } from "@ethannewiss/ui";
import { cloneElement } from "react";
import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { email, OrderForm, publish, save, sendTo, size } from "../test-support";

const filled = { email: "a@b.com", size: "s", intent: "save" };

test("an empty required TextField stops the form, shows why and gets focus, until filled in", async () => {
  const send = vi.fn();
  await render(
    <Form onSubmit={sendTo(send)}>
      <TextField label="Phone" name="phone" />
      <TextField label="Email" name="email" isRequired />
      <SubmitButton>Save</SubmitButton>
    </Form>,
  );

  await save.click();
  await expect.element(email).toHaveFocus();
  await expect.element(email).toHaveAccessibleDescription(/\S/);
  await expect.element(email).toBeInvalid();
  expect(send).not.toHaveBeenCalled();

  await userEvent.type(email, "a@b.com");
  await save.click();
  expect(send).toHaveBeenCalledExactlyOnceWith({
    phone: "",
    email: "a@b.com",
  });
});

test("an empty required Select stops the form, shows why and gets focus, until chosen", async () => {
  const send = vi.fn();
  await render(<OrderForm startSize={null} onSubmit={sendTo(send)} />);

  await save.click();
  await expect.element(size).toHaveFocus();
  await expect.element(size).toHaveAccessibleDescription(/\S/);
  expect(send).not.toHaveBeenCalled();

  await size.click();
  await page.getByRole("option", { name: "Small" }).click();
  await save.click();
  expect(send).toHaveBeenCalledExactlyOnceWith(filled);
});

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

test('validationBehavior="aria" sends a form whose required fields are empty', async () => {
  const send = vi.fn();
  await render(
    <OrderForm
      startEmail=""
      startSize={null}
      validationBehavior="aria"
      onSubmit={sendTo(send)}
    />,
  );

  await save.click();
  expect(send).toHaveBeenCalledTimes(1);
  expect(send.mock.lastCall?.[0]).toMatchObject({ email: "", intent: "save" });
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

test("SubmitButton has data-sending only while its form is pending", async () => {
  const { rerender } = await render(<OrderForm />);
  await expect.element(save).toBeVisible();
  await expect.element(save).not.toHaveAttribute("data-sending");

  await rerender(<OrderForm isPending />);
  await expect.element(save).toHaveAttribute("data-sending");

  await rerender(<OrderForm isPending={false} />);
  await expect.element(save).not.toHaveAttribute("data-sending");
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
