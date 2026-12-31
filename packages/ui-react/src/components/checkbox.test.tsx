import {
  Checkbox,
  CheckboxGroup,
  Form,
  type FormErrors,
  SubmitButton,
} from "@ethannewiss/ui-react";
import { expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { render } from "vitest-browser-react";
import { sendTo } from "../test-support";

const terms = page.getByRole("checkbox", { name: "I agree" });
const toppings = page.getByRole("group", { name: "Toppings" });
const save = page.getByRole("button", { name: "Save" });

type PizzaFormProps = {
  errors?: FormErrors;
  send: (fields: object) => void;
};

function PizzaForm({ errors, send }: PizzaFormProps) {
  return (
    <Form errors={errors} onSubmit={sendTo(send)}>
      <CheckboxGroup
        label="Toppings"
        name="topping"
        description="Pick any you like"
      >
        <Checkbox value="olives">Olives</Checkbox>
        <Checkbox value="basil">Basil</Checkbox>
      </CheckboxGroup>
      <Checkbox name="terms" value="yes" description="You can cancel later">
        I agree
      </Checkbox>
      <SubmitButton>Save</SubmitButton>
    </Form>
  );
}

test("a form sends the boxes that are ticked, and leaves out the rest", async () => {
  const send = vi.fn();
  await render(<PizzaForm send={send} />);
  await page.getByText("Basil").click();
  await save.click();
  expect(send).toHaveBeenLastCalledWith({ topping: "basil" });

  await page.getByText("I agree").click();
  await page.getByText("Basil").click();
  await save.click();
  expect(send).toHaveBeenLastCalledWith({ terms: "yes" });
});

test("a server error on a Checkbox describes it, takes focus and lets the form be sent again", async () => {
  const send = vi.fn();
  const { rerender } = await render(<PizzaForm send={send} />);
  const errors = { fields: { terms: ["Agree to go on"] } };
  await rerender(<PizzaForm send={send} errors={errors} />);

  await expect.element(terms).toHaveFocus();
  await expect.element(terms).toHaveAccessibleDescription(/Agree to go on/);
  await expect.element(terms).toHaveAccessibleDescription(/cancel later/);
  await expect
    .element(toppings)
    .not.toHaveAccessibleDescription(/Agree to go on/);
  await save.click();
  expect(send).toHaveBeenCalledTimes(1);
});

test("a server error on a CheckboxGroup describes the group, focuses its first box and lets the form be sent again", async () => {
  const send = vi.fn();
  const { rerender } = await render(<PizzaForm send={send} />);
  const errors = { fields: { topping: ["Sold out"] } };
  await rerender(<PizzaForm send={send} errors={errors} />);

  await expect
    .element(page.getByRole("checkbox", { name: "Olives" }))
    .toHaveFocus();
  await expect.element(toppings).toHaveAccessibleDescription(/Sold out/);
  await expect.element(toppings).toHaveAccessibleDescription(/any you like/);
  await expect.element(page.getByText("Sold out")).toBeVisible();
  await expect.element(terms).not.toHaveAccessibleDescription(/Sold out/);
  await save.click();
  expect(send).toHaveBeenCalledTimes(1);
});
