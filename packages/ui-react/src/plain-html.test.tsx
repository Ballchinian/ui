import { beforeAll, expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { examples } from "./plain-html-examples";
import "@ethannewiss/ui-react/styles.css";
import "../../../demo/sites/secret-santa.css";

const corner = { x: 0, y: 0 };

beforeAll(async () => {
  await page.viewport(400, 600);
  const still = document.createElement("style");
  still.textContent =
    "* { transition: none !important; } body { min-height: 500px; }";
  document.head.append(still);
});

async function takePicture() {
  const base64 = await page.screenshot({
    element: document.body,
    base64: true,
    save: false,
  });
  const image = new Image();
  image.src = `data:image/png;base64,${base64}`;
  await image.decode();
  const { width, height } = image;
  const canvas = new OffscreenCanvas(width, height).getContext("2d");
  if (!canvas) throw new Error("This browser has no canvas");
  canvas.drawImage(image, 0, 0);
  return canvas.getImageData(0, 0, width, height).data;
}

function countDifferences(picture: ImageDataArray, other: ImageDataArray) {
  // The browser rounds the same see-through colour up or down by one from one picture to the next.
  const rounding = 1;
  return picture.filter(
    (value, index) => Math.abs(value - (other[index] ?? 0)) > rounding,
  ).length;
}

async function takePictures(container: Element) {
  if (document.activeElement instanceof HTMLElement) {
    document.activeElement.blur();
  }
  await userEvent.hover(document.documentElement, { position: corner });
  const atRest = await takePicture();
  const control = container.querySelector<HTMLElement>(
    "button, input, select, textarea, summary, a",
  );
  if (!control) return { atRest, hovered: atRest, focused: atRest };
  await userEvent.hover(control.closest("label") ?? control, { force: true });
  const hovered = await takePicture();
  await userEvent.hover(document.documentElement, { position: corner });
  await userEvent.keyboard("{F2}");
  control.focus({ focusVisible: true });
  return { atRest, hovered, focused: await takePicture() };
}

test.each(examples)(
  "the $part looks the same in plain HTML",
  async (example) => {
    const { container, unmount } = await render(example.react);
    const inReact = await takePictures(container);
    await unmount();
    container.innerHTML = example.html;
    document.body.append(container);
    container.querySelector("dialog")?.showModal();
    const inPlainHtml = await takePictures(container);
    container.remove();

    const { atRest, hovered, focused } = inPlainHtml;
    const differences = {
      atRest: countDifferences(inReact.atRest, atRest),
      hovered: countDifferences(inReact.hovered, hovered),
      focused: countDifferences(inReact.focused, focused),
    };
    expect(differences).toEqual({ atRest: 0, hovered: 0, focused: 0 });
  },
);

test("a checkbox ticked with a mouse looks the same in plain HTML", async () => {
  const example = examples.find(({ part }) => part === "checkbox");
  if (!example) throw new Error("There is no checkbox example");
  const reminders = page.getByText("Send reminders");

  const { container, unmount } = await render(example.react);
  await userEvent.click(reminders);
  const inReact = await takePicture();
  await unmount();
  container.innerHTML = example.html;
  document.body.append(container);
  await userEvent.click(reminders);
  const inPlainHtml = await takePicture();
  container.remove();

  expect(countDifferences(inReact, inPlainHtml)).toBe(0);
});

test("every part disappears when it is marked as hidden", () => {
  const container = document.createElement("div");
  container.innerHTML = examples.map(({ html }) => html).join("");
  document.body.append(container);
  container.querySelector("dialog")?.show();
  const parts = [...container.querySelectorAll<HTMLElement>("[class^=ui-]")];
  const stillVisible = parts.filter((part) => {
    part.hidden = true;
    const isVisible = part.checkVisibility();
    part.hidden = false;
    return isVisible;
  });
  container.remove();

  expect(parts.length).toBeGreaterThan(0);
  expect(stillVisible.map(({ className }) => className)).toEqual([]);
});
