import { Select } from "@ethannewiss/ui";
import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { sendTo } from "../test-support";

const colours = [
  { id: "c-1", label: "Red" },
  { id: "c-2", label: "Green" },
  { id: "c-3", label: "Blue" },
];

test("an option chosen by keyboard shows its label and sends its id", async () => {
  const send = vi.fn();
  await render(
    <form onSubmit={sendTo(send)}>
      <Select label="Colour" name="colour" options={colours} />
      <button type="submit">Send</button>
    </form>,
  );
  const control = page.getByRole("button", { name: /Colour/ });

  await userEvent.tab();
  await userEvent.keyboard("{Enter}");
  await expect.element(page.getByRole("option", { name: "Red" })).toBeVisible();
  await userEvent.keyboard("{End}{Enter}");
  await expect.element(control).toHaveTextContent("Blue");

  await userEvent.tab();
  await userEvent.keyboard("{Enter}");
  expect(send).toHaveBeenCalledExactlyOnceWith({ colour: "c-3" });
});
