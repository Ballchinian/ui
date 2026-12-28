import { Select, type SelectProps } from "@ethannewiss/ui";
import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { sendTo } from "../test-support";

const options = [
  { id: "c-1", label: "Red" },
  { id: "c-2", label: "Green" },
  { id: "c-3", label: "Blue" },
];
const control = page.getByRole("button", { name: /Colour/ });
const sendButton = page.getByRole("button", { name: "Send" });

async function renderInForm(props: Partial<SelectProps> = {}) {
  const send = vi.fn();
  await render(
    <form onSubmit={sendTo(send)}>
      <Select label="Colour" name="colour" options={options} {...props} />
      <button type="submit">Send</button>
    </form>,
  );
  return send;
}

test("the label names the control and the description describes it", async () => {
  await renderInForm({ description: "Used for the cover" });

  await expect
    .element(control)
    .toHaveAccessibleDescription("Used for the cover");
  await expect.element(page.getByText("Used for the cover")).toBeVisible();
});

test("opening the control offers every option by its label, in the order given", async () => {
  await renderInForm();

  await control.click();
  await expect.element(page.getByRole("option").first()).toBeVisible();
  const shown = page.getByRole("option").elements();
  expect(shown.map((option) => option.textContent)).toEqual([
    "Red",
    "Green",
    "Blue",
  ]);
});

test("an option chosen by mouse shows its label and sends its id", async () => {
  const send = await renderInForm();

  await control.click();
  await page.getByRole("option", { name: "Green" }).click();
  await expect.element(control).toHaveTextContent("Green");
  await sendButton.click();
  expect(send).toHaveBeenCalledExactlyOnceWith({ colour: "c-2" });
});

test("an option can be chosen and sent by keyboard alone", async () => {
  const send = await renderInForm();

  await userEvent.tab();
  await expect.element(control).toHaveFocus();
  await userEvent.keyboard("{Enter}");
  await expect.element(page.getByRole("option", { name: "Red" })).toBeVisible();
  await userEvent.keyboard("{End}{Enter}");
  await expect.element(control).toHaveTextContent("Blue");
  await expect.element(control).toHaveFocus();

  await userEvent.tab();
  await userEvent.keyboard("{Enter}");
  expect(send).toHaveBeenCalledExactlyOnceWith({ colour: "c-3" });
});

test("defaultValue starts chosen by its id, and can be changed", async () => {
  const send = await renderInForm({ defaultValue: "c-2" });

  await expect.element(control).toHaveTextContent("Green");
  await sendButton.click();
  expect(send).toHaveBeenLastCalledWith({ colour: "c-2" });

  await control.click();
  await page.getByRole("option", { name: "Red" }).click();
  await expect.element(control).toHaveTextContent("Red");
  await expect.element(control).not.toHaveTextContent("Green");
  await sendButton.click();
  expect(send).toHaveBeenLastCalledWith({ colour: "c-1" });
});

test("two options with the same label each send their own id", async () => {
  const send = await renderInForm({
    options: [
      { id: "york-uk", label: "York" },
      { id: "york-us", label: "York" },
    ],
  });

  await control.click();
  await page.getByRole("option", { name: "York" }).nth(1).click();
  await expect.element(control).toHaveTextContent("York");
  await sendButton.click();
  expect(send).toHaveBeenCalledExactlyOnceWith({ colour: "york-us" });
});
