import { expect, type Locator, type Page, test } from "@playwright/test";
import { demoUrl } from "./support/sites.ts";

const lightRed = "rgb(255, 163, 156)";

function openSite(page: Page, site: string) {
  return page.goto(`${demoUrl}/?site=${site}`);
}

function colourOf(locator: Locator) {
  return locator.evaluate((element) => getComputedStyle(element).color);
}

function controlsOf(page: Page) {
  return page
    .getByRole("button")
    .or(page.getByRole("link"))
    .or(page.getByRole("textbox"));
}

async function readLooks(controls: Locator) {
  await expect(controls.first()).toBeVisible();
  const styles = await controls.evaluateAll((elements) =>
    elements.map((element) => {
      const style = getComputedStyle(element);
      return [...style]
        .filter((property) => !/^(--|color-scheme$)/.test(property))
        .map((property) => `${property}: ${style.getPropertyValue(property)}`);
    }),
  );
  const colour = /\b(?:rgba?|color|oklab|oklch|lab|lch)\([^()]*\)/g;
  return {
    colours: styles.map((style) => style.join().match(colour)),
    shapes: styles.map((style) =>
      style.map((line) => line.replace(colour, "a colour")),
    ),
  };
}

test("switching site changes the colours of the controls and nothing else", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(demoUrl);
  const switcher = page.getByRole("combobox", { name: "Site", exact: true });
  const controls = controlsOf(page);
  const start = await readLooks(controls);
  let before = start;

  for (const site of ["secret-santa", "portfolio", "memory"]) {
    await switcher.selectOption(site);
    await expect
      .poll(async () => (await readLooks(controls)).colours)
      .not.toEqual(before.colours);
    const after = await readLooks(controls);
    expect(after.shapes).toEqual(before.shapes);
    before = after;
  }
  await expect
    .poll(async () => (await readLooks(controls)).colours, {
      message: "the demo starts on memory",
    })
    .toEqual(start.colours);
});

test("only memory follows the device between light and dark", async ({
  page,
}) => {
  const follows: Record<string, boolean> = {};
  for (const site of ["memory", "secret-santa", "portfolio"]) {
    await openSite(page, site);
    const heading = page.getByRole("heading", { level: 1 });
    await page.emulateMedia({ colorScheme: "light" });
    const onLight = await colourOf(heading);
    await page.emulateMedia({ colorScheme: "dark" });
    follows[site] = (await colourOf(heading)) !== onLight;
  }

  expect(follows).toEqual({
    memory: true,
    "secret-santa": false,
    portfolio: false,
  });
});

function darkCard(page: Page) {
  const create = page.getByRole("button", { name: "Create" });
  return page.locator(".ui-dark").filter({ has: create });
}

function isLightOnDark(surface: Locator) {
  return surface.evaluate((element) => {
    const canvas = document.createElement("canvas").getContext("2d");
    if (!canvas) throw new Error("This browser has no canvas");
    const brightness = (colour: string) => {
      canvas.fillStyle = colour;
      canvas.fillRect(0, 0, 1, 1);
      const [red = 0, green = 0, blue = 0] = canvas.getImageData(
        0,
        0,
        1,
        1,
      ).data;
      return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
    };
    const { color, backgroundColor } = getComputedStyle(element);
    return brightness(color) > 128 && brightness(backgroundColor) < 128;
  });
}

for (const site of ["memory", "secret-santa"]) {
  test(`the dark card is dark, with the light red error, on a light ${site} page`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await openSite(page, site);
    const card = darkCard(page);

    await expect(card.getByText("We couldn't save this.")).toHaveCSS(
      "color",
      lightRed,
    );
    expect(await isLightOnDark(card)).toBe(true);
  });
}

test("the controls on memory's dark card look the same on a light and a dark device", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "light" });
  await openSite(page, "memory");
  const controls = darkCard(page).locator("button, input, label");
  const onLight = await readLooks(controls);

  await page.emulateMedia({ colorScheme: "dark" });
  await expect
    .poll(async () => (await readLooks(controls)).colours)
    .toEqual(onLight.colours);
});

test("keyboard focus is visible in forced colors", async ({ page }) => {
  await page.emulateMedia({ forcedColors: "active" });
  await openSite(page, "memory");
  const buttons = page.getByRole("region", { name: "Button and ButtonLink" });
  const card = darkCard(page);
  const controls = {
    button: card.getByRole("button", { name: "Create" }),
    link: buttons.getByRole("link").first(),
    field: card.getByRole("textbox", { name: "Name on a dark card" }),
    select: card.getByRole("button", { name: /Budget on a dark card/ }),
  };

  for (const [kind, control] of Object.entries(controls)) {
    await control.focus();
    await page.keyboard.press("Tab");
    await page.keyboard.press("Shift+Tab");
    await expect(control).toBeFocused();
    const { outlineStyle, outlineWidth } = await control.evaluate((element) => {
      const style = getComputedStyle(element);
      return {
        outlineStyle: style.outlineStyle,
        outlineWidth: Number.parseFloat(style.outlineWidth),
      };
    });
    expect(outlineStyle, kind).not.toBe("none");
    expect(outlineWidth, kind).toBeGreaterThanOrEqual(2);
  }
});
