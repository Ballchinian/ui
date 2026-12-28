import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import {
  bothFields,
  email,
  isMarkedInvalid,
  OrderForm,
  save,
  sendTo,
  size,
} from "../test-support";

async function chooseLarge() {
  await size.click();
  await page.getByRole("option", { name: "Large" }).click();
  await expect.element(size).toHaveTextContent("Large");
  await expect.element(size).toHaveFocus();
}

test("a form error is announced, and goes when errors no longer has it", async () => {
  const { rerender } = await render(
    <OrderForm errors={{ form: "Shop closed" }} />,
  );
  await expect
    .element(page.getByRole("alert"))
    .toHaveTextContent("Shop closed");

  await rerender(<OrderForm errors={{}} />);
  await expect.element(page.getByRole("alert")).not.toBeInTheDocument();
  await expect.element(email).toBeVisible();
});

test.each(bothFields)(
  "a $field shows all its errors, is marked and described by them, and the other field is not",
  async ({ name, control }) => {
    const fields = { [name]: ["Not allowed", "Already used"] };
    await render(<OrderForm errors={{ fields }} />);

    await expect.element(page.getByText(/Not allowed/)).toBeVisible();
    await expect.element(page.getByText(/Already used/)).toBeVisible();
    await expect.element(control).toHaveAccessibleDescription(/Not allowed/);
    await expect.element(control).toHaveAccessibleDescription(/Already used/);
    expect(isMarkedInvalid(control)).toBe(true);

    const other = name === "email" ? size : email;
    await expect.element(other).not.toHaveAccessibleDescription(/Not allowed/);
    expect(isMarkedInvalid(other)).toBe(false);
  },
);

test("a field with an error is still described by its description", async () => {
  await render(<OrderForm errors={{ fields: { email: ["Already used"] } }} />);
  await expect.element(email).toHaveAccessibleDescription(/Already used/);
  await expect.element(email).toHaveAccessibleDescription(/We reply here/);
});

test.each([
  {
    first: "the TextField, even if errors lists the Select before it",
    fields: { size: ["Sold out"], email: ["Already used"] },
    control: email,
  },
  {
    first: "the Select when only it has an error",
    fields: { size: ["Sold out"] },
    control: size,
  },
])("when errors arrive, focus moves to $first", async ({ fields, control }) => {
  const onSubmit = sendTo(vi.fn());
  const { rerender } = await render(<OrderForm onSubmit={onSubmit} />);
  await save.click();
  await expect.element(save).toHaveFocus();

  await rerender(<OrderForm onSubmit={onSubmit} errors={{ fields }} />);
  await expect.element(control).toHaveFocus();
});

test("rendering again with the same errors leaves focus where the person put it", async () => {
  const errors = { fields: { email: ["Already used"] } };
  const { rerender } = await render(<OrderForm />);
  await rerender(<OrderForm errors={errors} />);
  await expect.element(email).toHaveFocus();

  await userEvent.tab();
  await expect.element(size).toHaveFocus();
  await rerender(<OrderForm errors={errors} aria-label="Order" />);
  await expect.element(page.getByRole("form", { name: "Order" })).toBeVisible();
  await expect.element(size).toHaveFocus();
});

test.each([
  {
    field: "TextField",
    name: "email",
    control: email,
    edit: () => userEvent.type(email, "x"),
  },
  { field: "Select", name: "size", control: size, edit: chooseLarge },
])(
  "a server error on a $field stays through editing and leaving, until errors drops it",
  async ({ name, control, edit }) => {
    const fields = { [name]: ["Not allowed"] };
    const { rerender } = await render(<OrderForm errors={{ fields }} />);
    await expect.element(control).toHaveAccessibleDescription(/Not allowed/);

    await edit();
    await userEvent.tab();
    await expect.element(control).not.toHaveFocus();
    await expect.element(control).toHaveAccessibleDescription(/Not allowed/);
    expect(isMarkedInvalid(control)).toBe(true);

    await rerender(<OrderForm errors={{ form: "Try later" }} />);
    await expect.element(page.getByRole("alert")).toBeVisible();
    await expect
      .element(control)
      .not.toHaveAccessibleDescription(/Not allowed/);
    expect(isMarkedInvalid(control)).toBe(false);
  },
);
