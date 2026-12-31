import { TextField } from "@ethannewiss/ui-react";
import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { sendTo } from "../test-support";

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
