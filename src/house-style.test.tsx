import { Button, Form, Select, TextField } from "@ethannewiss/ui";
import "@ethannewiss/ui/styles.css";
import type { ReactNode } from "react";
import { expect, test } from "vitest";
import { type Locator, page, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";

const siteColours = {
  background: ["rgb(255 255 255)", "rgb(20 20 40)"],
  text: ["rgb(0 0 90)", "rgb(230 230 255)"],
  action: ["rgb(0 100 0)", "rgb(150 255 150)"],
  "on-action": ["rgb(255 255 200)", "rgb(0 40 0)"],
  secondary: ["rgb(200 220 240)", "rgb(60 60 100)"],
  "on-secondary": ["rgb(60 0 60)", "rgb(255 220 255)"],
  field: ["rgb(240 240 220)", "rgb(40 20 0)"],
  "on-field": ["rgb(70 40 0)", "rgb(255 240 210)"],
} as const;
const errorColour = { light: "#a3262b", dark: "#ffa39c" };
type Scheme = keyof typeof errorColour;

function siteColour(name: keyof typeof siteColours, scheme: Scheme = "light") {
  return siteColours[name][scheme === "light" ? 0 : 1];
}

function siteCss(scheme: Scheme) {
  const colours = Object.entries(siteColours).map(
    ([name, pair]) => `--color-${name}: light-dark(${pair.join()});`,
  );
  return `@layer tokens {
    :root, .ui-dark { color-scheme: ${scheme}; ${colours.join(" ")} }
  }`;
}

function renderSite(children: ReactNode, scheme: Scheme = "light", css = "") {
  return render(
    <>
      <style>{siteCss(scheme) + css}</style>
      <main style={{ color: "var(--color-text)" }}>{children}</main>
    </>,
  );
}

const button = (name: string | RegExp) => page.getByRole("button", { name });
const create = button("Create");
const join = button("Join");
const cancel = button("Cancel");
const guest = page.getByRole("textbox", { name: "Guest" });
const story = page.getByRole("textbox", { name: "Story" });
const budget = button(/Budget$/);
const email = page.getByRole("textbox", { name: "Email" });
const size = button(/Size$/);
const fields = [
  { kind: "TextField", control: guest },
  { kind: "multi-line TextField", control: story },
  { kind: "Select", control: budget },
];
const controls = [create, join, cancel, guest, story, budget];
const texts = ["Guest", "Budget", "Shown to all", "Per person", "Already used"];
const lowOnly = [{ id: "low", label: "Low" }];
const errors = {
  form: "Not saved",
  fields: { email: ["Already used"], size: ["Sold out"] },
};

function EveryControl() {
  return (
    <Form errors={errors}>
      <Button>Create</Button>
      <Button variant="secondary">Join</Button>
      <Button variant="quiet">Cancel</Button>
      <TextField label="Guest" description="Shown to all" name="guest" />
      <TextField label="Story" name="story" multiline />
      <Select
        label="Budget"
        description="Per person"
        name="budget"
        options={lowOnly}
      />
      <TextField label="Email" name="email" />
      <Select label="Size" name="size" options={[]} />
    </Form>
  );
}

const styleOf = (locator: Locator) => getComputedStyle(locator.element());
const styleOfText = (text: string) =>
  styleOf(page.getByText(text, { exact: true }));

function edgesOf(button: Locator) {
  const style = styleOf(button);
  const width = Number.parseFloat(style.borderWidth);
  const isVisible =
    width > 0 && rgba(style.borderColor) !== rgba("transparent");
  const paddings = [style.paddingTop, style.paddingRight, style.paddingLeft];
  const [top, right, left] = paddings.map((x) => Number.parseFloat(x) + width);
  return { border: isVisible ? "visible" : "none", top, right, left };
}

function rgba(paint: string | ((canvas: CanvasRenderingContext2D) => void)) {
  const canvas = document.createElement("canvas").getContext("2d");
  if (!canvas) throw new Error("This browser has no canvas");
  if (typeof paint === "string") {
    canvas.fillStyle = paint;
    canvas.fillRect(0, 0, 1, 1);
  } else {
    paint(canvas);
  }
  return canvas.getImageData(0, 0, 1, 1).data.join(" ");
}

test("solid buttons have 14px corners, weight 600, 16px text, 16px 24px around it and no border", async () => {
  await renderSite(<EveryControl />);

  for (const solid of [create, join]) {
    const { borderRadius, fontWeight, fontSize } = styleOf(solid);
    const look = [borderRadius, fontWeight, fontSize];
    expect(look).toEqual(["14px", "600", "16px"]);
    const edges = { border: "none", top: 16, right: 24, left: 24 };
    expect(edgesOf(solid)).toEqual(edges);
  }
});

test("a quiet button is only text in the colour around it, with 8px at its sides", async () => {
  await renderSite(
    <div style={{ color: "rgb(1 2 3)" }}>
      <Button variant="quiet">Cancel</Button>
    </div>,
  );

  const style = styleOf(cancel);
  expect(rgba(style.color)).toBe(rgba("rgb(1 2 3)"));
  expect(rgba(style.backgroundColor)).toBe(rgba("transparent"));
  expect([style.fontSize, style.fontWeight]).toEqual(["16px", "600"]);
  const edges = { border: "none", right: 8, left: 8 };
  expect(edgesOf(cancel)).toMatchObject(edges);
});

test.each(fields)(
  "a $kind has 14px corners, a 1px border, 8px 16px inside and 16px text",
  async ({ control }) => {
    await renderSite(<EveryControl />);

    const { borderRadius, border, padding, fontSize } = styleOf(control);
    expect(border).toMatch(/^1px solid /);
    const look = [borderRadius, padding, fontSize];
    expect(look).toEqual(["14px", "8px 16px", "16px"]);
  },
);

test("labels are 14px and bold, descriptions and errors are 14px", async () => {
  await renderSite(<EveryControl />);

  for (const text of [...texts, "Sold out"]) {
    expect(styleOfText(text).fontSize).toBe("14px");
  }
  expect(styleOfText("Guest").fontWeight).toBe("700");
  expect(styleOfText("Budget").fontWeight).toBe("700");
});

test("everything uses the font family of the page", async () => {
  const css = "body { font-family: Papyrus }";
  await renderSite(<EveryControl />, "light", css);

  const styles = [...controls.map(styleOf), ...texts.map(styleOfText)];
  for (const { fontFamily } of styles) expect(fontFamily).toBe("Papyrus");
  await budget.click();
  const option = page.getByRole("option");
  await expect.element(option).toHaveStyle({ fontFamily: "Papyrus" });
});

function textSizes() {
  const styles = [...controls.map(styleOf), ...texts.map(styleOfText)];
  return styles.map(({ fontSize, height }) => ({ fontSize, height }));
}

test("the font size and line height around a control do not change it", async () => {
  const { rerender } = await render(<EveryControl />);
  const usual = textSizes();

  await rerender(
    <div style={{ fontSize: 30, lineHeight: 3 }}>
      <EveryControl />
    </div>,
  );
  expect(textSizes()).toEqual(usual);
});

test("text grows with the text size a visitor chose in the browser", async () => {
  const css = ":root { font-size: 200% }";
  await renderSite(<EveryControl />, "light", css);

  for (const control of controls) {
    expect(styleOf(control).fontSize).toBe("32px");
  }
});

type ColourProperty = "color" | "backgroundColor" | "borderColor";

function expectColours(scheme: Scheme) {
  const text = siteColour("text", scheme);
  const onField = siteColour("on-field", scheme);
  const quiet = `color-mix(in srgb, ${text} 72%, transparent)`;
  const border = `color-mix(in srgb, ${onField} 72%, transparent)`;
  const error = errorColour[scheme];
  const see = (part: Locator, property: ColourProperty, is: string) =>
    expect.soft(rgba(styleOf(part)[property]), part.selector).toBe(rgba(is));

  see(create, "color", siteColour("on-action", scheme));
  see(create, "backgroundColor", siteColour("action", scheme));
  see(join, "color", siteColour("on-secondary", scheme));
  see(join, "backgroundColor", siteColour("secondary", scheme));
  see(cancel, "color", text);
  see(page.getByText("Guest"), "color", text);
  see(page.getByText("Shown to all"), "color", quiet);
  see(page.getByText("Per person"), "color", quiet);
  for (const { control } of fields) {
    see(control, "color", onField);
    see(control, "backgroundColor", siteColour("field", scheme));
    see(control, "borderColor", border);
  }
  for (const message of ["Not saved", "Already used", "Sold out"]) {
    see(page.getByText(message), "color", error);
  }
  for (const invalid of [email, size]) see(invalid, "borderColor", error);
}

test.each(["light", "dark"] as const)(
  "on a %s page every control uses the site's colours, and the library's red for errors",
  async (scheme) => {
    await renderSite(<EveryControl />, scheme);
    expectColours(scheme);
  },
);

test("a dark surface on a light page is dark, and so is every control inside", async () => {
  await renderSite(
    <div className="ui-dark" data-testid="surface">
      <EveryControl />
    </div>,
  );

  const { backgroundColor, color } = styleOf(page.getByTestId("surface"));
  expect(rgba(backgroundColor)).toBe(rgba(siteColour("background", "dark")));
  expect(rgba(color)).toBe(rgba(siteColour("text", "dark")));
  expectColours("dark");
});

test("a hovered solid button is its colour mixed with 10% black", async () => {
  await renderSite(<EveryControl />);

  const solids = { action: create, secondary: join };
  for (const name of ["action", "secondary"] as const) {
    const control = solids[name];
    await userEvent.hover(control);
    await expect
      .poll(() => rgba(styleOf(control).backgroundColor))
      .toBe(rgba(`color-mix(in srgb, ${siteColour(name)} 90%, black)`));
  }
});

async function coloursLeftOf(control: Locator, surface: Locator) {
  const options = { element: surface, base64: true, save: false } as const;
  const image = new Image();
  image.src = `data:image/png;base64,${await page.screenshot(options)}`;
  await image.decode();
  const box = control.element().getBoundingClientRect();
  const frame = surface.element().getBoundingClientRect();
  const middle = Math.round(box.top - frame.top + box.height / 2);
  const width = Math.round(box.left - frame.left);
  const row = Array.from({ length: width }, (_, x) =>
    rgba((canvas) => canvas.drawImage(image, -x, -middle)),
  );
  return row.filter((colour, x) => colour !== row[x - 1]);
}

test.each([
  ["Button", create, <Button key="button">Create</Button>],
  ["TextField", guest, <TextField key="text" label="Guest" />],
  ["long TextField", story, <TextField key="long" label="Story" multiline />],
  ["Select", budget, <Select key="s" label="Budget" options={lowOnly} />],
] as const)(
  "keyboard focus on a %s shows a ring in the text colour after a gap in the background colour",
  async (_kind, control, example) => {
    const around = "rgb(0 200 200)";
    await renderSite(
      <div data-testid="surface" style={{ padding: 20, background: around }}>
        {example}
      </div>,
    );
    await userEvent.tab();
    await expect.element(control).toHaveFocus();

    const ring = [around, siteColour("text"), siteColour("background")];
    await expect
      .poll(() => coloursLeftOf(control, page.getByTestId("surface")))
      .toEqual(ring.map((colour) => rgba(colour)));
  },
);
