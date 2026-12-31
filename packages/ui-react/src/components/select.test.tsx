import { Form, Select, SubmitButton } from "@ethannewiss/ui-react";
import { expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { render } from "vitest-browser-react";
import { sendTo } from "../test-support";

const colours = [
  { id: "c-1", label: "Red" },
  { id: "c-2", label: "Green" },
  { id: "c-3", label: "Blue" },
];

test("a chosen option sends its id, and choosing nothing sends an empty answer", async () => {
  const send = vi.fn();
  const onChange = vi.fn();
  await render(
    <Form onSubmit={sendTo(send)}>
      <Select
        label="Colour"
        name="colour"
        options={colours}
        onChange={onChange}
      />
      <SubmitButton>Send</SubmitButton>
    </Form>,
  );
  const submit = page.getByRole("button", { name: "Send" });

  await submit.click();
  expect(send).toHaveBeenLastCalledWith({ colour: "" });

  await page.getByLabelText("Colour").selectOptions("Blue");
  await submit.click();
  expect(onChange).toHaveBeenCalledExactlyOnceWith("c-3");
  expect(send).toHaveBeenLastCalledWith({ colour: "c-3" });
});
