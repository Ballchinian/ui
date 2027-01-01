import { Dialog, TextField } from "@ethannewiss/ui-react";
import { useState } from "react";
import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";

const dialog = page.getByRole("dialog", { name: "Cancel film night?" });
const opener = page.getByRole("button", { name: "Cancel it" });
const keep = page.getByRole("button", { name: "Keep it" });
const reason = page.getByRole("textbox", { name: "Reason" });

const withEscape = {
  way: "Escape",
  close: () => userEvent.keyboard("{Escape}"),
};
const withButton = { way: "a button inside", close: () => keep.click() };
const closings = [withEscape, withButton];

type FilmNightProps = {
  startsOpen?: boolean;
  onClose?: () => void;
  onReachBehind?: () => void;
};

function FilmNight({ startsOpen, onClose, onReachBehind }: FilmNightProps) {
  const [isOpen, setIsOpen] = useState(startsOpen ?? false);
  const tellAndClose = () => {
    onClose?.();
    setIsOpen(false);
  };
  return (
    <>
      <button type="button" onClick={() => setIsOpen(true)}>
        Cancel it
      </button>
      <button type="button" onClick={onReachBehind} onFocus={onReachBehind}>
        Behind
      </button>
      <Dialog title="Cancel film night?" isOpen={isOpen} onClose={tellAndClose}>
        <TextField label="Reason" name="reason" />
        <button type="button" onClick={() => setIsOpen(false)}>
          Keep it
        </button>
      </Dialog>
    </>
  );
}

function Notice({ onClose }: { onClose: () => void }) {
  const [isOpen, setIsOpen] = useState(false);
  const close = () => {
    onClose();
    setIsOpen(false);
  };
  return (
    <>
      <button type="button" onClick={() => setIsOpen(true)}>
        Cancel it
      </button>
      <Dialog title="Cancel film night?" isOpen={isOpen} onClose={close}>
        <form method="dialog">
          <button type="submit">Keep it</button>
        </form>
      </Dialog>
    </>
  );
}

const expectFocusInside = () =>
  expect
    .poll(() => dialog.element().contains(document.activeElement))
    .toBe(true);

test("an open dialog is heard by its title, and nothing behind it can be reached or pressed", async () => {
  const onReachBehind = vi.fn();
  await render(<FilmNight onReachBehind={onReachBehind} />);
  await opener.click();
  await expect.element(dialog).toBeVisible();
  await expectFocusInside();

  for (const key of ["{Tab}", "{Shift>}{Tab}{/Shift}"]) {
    for (let presses = 0; presses < 4; presses += 1) {
      await userEvent.keyboard(key);
    }
  }
  await userEvent.click(page.getByText("Behind"), { force: true });
  expect(onReachBehind).not.toHaveBeenCalled();
});

test.each(closings)(
  "closing with $way puts focus back on the button that opened it, every time",
  async ({ close }) => {
    await render(<FilmNight />);
    for (const _visit of ["first", "second"]) {
      await opener.click();
      await expect.element(dialog).toBeVisible();
      await close();
      await expect.element(dialog).not.toBeInTheDocument();
      await expect.element(opener).toHaveFocus();
    }
  },
);

test.each([
  { ...withEscape, calls: "exactly once", fewest: 1 },
  { ...withButton, calls: "at most once", fewest: 0 },
])("closing with $way tells the site $calls", async ({ close, fewest }) => {
  const onClose = vi.fn();
  await render(<FilmNight onClose={onClose} />);
  await opener.click();
  await expect.element(dialog).toBeVisible();
  await close();
  await expect.element(dialog).not.toBeInTheDocument();

  // Opening again leaves time for a late second call to arrive.
  await opener.click();
  await expect.element(dialog).toBeVisible();
  expect(onClose.mock.calls.length).toBeGreaterThanOrEqual(fewest);
  expect(onClose.mock.calls.length).toBeLessThanOrEqual(1);
});

test("Escape leaves the dialog open until the site closes it", async () => {
  const onClose = vi.fn();
  const props = { title: "Cancel film night?", onClose, children: "Sure?" };
  const { rerender } = await render(<Dialog {...props} isOpen />);
  await expect.element(dialog).toBeVisible();

  for (const told of [1, 2]) {
    await userEvent.keyboard("{Escape}");
    await expect.poll(() => onClose.mock.calls.length).toBe(told);
    await expect.element(dialog).toBeVisible();
  }
  await rerender(<Dialog {...props} isOpen={false} />);
  await expect.element(dialog).not.toBeInTheDocument();
});

test.each(closings)(
  "what was typed is gone when the dialog opens again after $way",
  async ({ close }) => {
    await render(<FilmNight />);
    await opener.click();
    await reason.fill("Too few people");
    await close();
    await expect.element(dialog).not.toBeInTheDocument();

    await opener.click();
    await expect.element(reason).toHaveValue("");
  },
);

test("a form inside that closes the dialog by itself tells the site once, and the dialog can open again", async () => {
  const onClose = vi.fn();
  await render(<Notice onClose={onClose} />);

  for (const told of [1, 2]) {
    await opener.click();
    await expect.element(dialog).toBeVisible();
    await keep.click();
    await expect.element(dialog).not.toBeInTheDocument();
    await expect.poll(() => onClose.mock.calls.length).toBe(told);
  }
});

test("a dialog that starts open is heard, holds focus and closes", async () => {
  const onClose = vi.fn();
  await render(<FilmNight startsOpen onClose={onClose} />);
  await expect.element(dialog).toBeVisible();
  await expectFocusInside();

  await userEvent.keyboard("{Escape}");
  await expect.element(dialog).not.toBeInTheDocument();
  await opener.click();
  await expect.element(dialog).toBeVisible();
  expect(onClose).toHaveBeenCalledTimes(1);
});
