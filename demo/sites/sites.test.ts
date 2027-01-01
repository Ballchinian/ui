import "@ethannewiss/ui-react/styles.css";
import { expect, test } from "vitest";

const files = import.meta.glob<string>("./*.css", {
  query: "?raw",
  import: "default",
  eager: true,
});
const sites = Object.entries(files).map(([path, css]) => ({
  site: path.replace(/^\.\/|\.css$/g, ""),
  css,
}));

const colours = [
  "--color-action",
  "--color-background",
  "--color-field",
  "--color-on-action",
  "--color-on-field",
  "--color-on-secondary",
  "--color-secondary",
  "--color-text",
];
const error = "var(--ui-color-error)";
const good = "var(--ui-color-good)";
const mixed = (colour: string, share: string, other: string) =>
  `color-mix(in srgb, ${colour} var(${share}), ${other})`;

const text = "var(--color-text)";
const background = "var(--color-background)";
const onField = "var(--color-on-field)";
const field = "var(--color-field)";
const quietText = mixed(text, "--ui-quiet", "transparent");
const quietOnField = mixed(onField, "--ui-quiet", "transparent");
const pairs = [
  ...["action", "secondary"].flatMap((name) => {
    const [front, back] = [`var(--color-on-${name})`, `var(--color-${name})`];
    const hovered = mixed(back, "--ui-hover", "black");
    return [
      { what: `${name} button`, front, back, least: 4.5 },
      { what: `hovered ${name} button`, front, back: hovered, least: 4.5 },
    ];
  }),
  { what: "text", front: text, back: background, least: 4.5 },
  { what: "quiet text", front: quietText, back: background, least: 4.5 },
  { what: "error", front: error, back: background, least: 4.5 },
  { what: "good news", front: good, back: background, least: 4.5 },
  { what: "field text", front: onField, back: field, least: 4.5 },
  { what: "placeholder", front: quietOnField, back: field, least: 4.5 },
  { what: "field border", front: quietOnField, back: field, least: 3 },
];
// Only on a page, because a light card is not meant to sit inside a dark one.
const lightCardPairs = [
  {
    what: "quiet text in a card",
    front: quietOnField,
    back: field,
    least: 4.5,
  },
  { what: "error in a card", front: error, back: field, least: 4.5 },
  { what: "good news in a card", front: good, back: field, least: 4.5 },
];

const siteStyle = document.createElement("style");
document.head.append(siteStyle);

function showSite(css: string) {
  siteStyle.textContent = css;
  const root = getComputedStyle(document.documentElement);
  return { colorScheme: root.colorScheme };
}

function luminance(layers: string[]) {
  const canvas = document.createElement("canvas").getContext("2d");
  if (!canvas) throw new Error("This browser has no canvas");
  for (const colour of layers) {
    canvas.fillStyle = colour;
    canvas.fillRect(0, 0, 1, 1);
  }
  const [red = 0, green = 0, blue = 0] = [
    ...canvas.getImageData(0, 0, 1, 1).data,
  ].map((value) => {
    const share = value / 255;
    return share <= 0.04045 ? share / 12.92 : ((share + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

function contrast(probe: HTMLElement, front: string, back: string) {
  probe.style.color = front;
  probe.style.backgroundColor = back;
  const { color, backgroundColor } = getComputedStyle(probe);
  const fill = luminance([backgroundColor]);
  const ink = luminance([backgroundColor, color]);
  return (Math.max(fill, ink) + 0.05) / (Math.min(fill, ink) + 0.05);
}

function findUnreadable({
  place = "",
  className = "",
  colorScheme = "",
  checks = pairs,
}) {
  const surface = document.createElement("div");
  surface.className = className;
  surface.style.colorScheme = colorScheme;
  const probe = surface.appendChild(document.createElement("span"));
  document.body.append(surface);
  const problems = checks.flatMap(({ what, front, back, least }) => {
    const ratio = contrast(probe, front, back);
    const problem = `${what} on a ${place}: ${ratio.toFixed(2)}, not ${least}`;
    return ratio < least ? [problem] : [];
  });
  surface.remove();
  return problems;
}

function rulesIn(css: string) {
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(css);
  return [...sheet.cssRules].flatMap((layer) => {
    if (!(layer instanceof CSSLayerBlockRule)) return layer.cssText;
    return [...layer.cssRules].map((rule) => {
      if (!(rule instanceof CSSStyleRule)) return rule.cssText;
      const { selectorText: on, style } = rule;
      return { layer: layer.name, on, sets: [...style].sort() };
    });
  });
}

test.each(sites)("$site sets the eight colours and nothing else", ({ css }) => {
  const sets = [...colours, "color-scheme"].sort();
  expect(rulesIn(css)).toEqual([
    { layer: "tokens", on: ":root, .ui-dark", sets },
  ]);
});

test.each(sites)(
  "$site meets WCAG AA contrast on its page and on a dark surface",
  ({ css }) => {
    const pages = showSite(css)
      .colorScheme.split(" ")
      .map((colorScheme) => ({
        place: `${colorScheme} page`,
        colorScheme,
        checks: [...pairs, ...lightCardPairs],
      }));
    const surfaces = [...pages, { place: "dark card", className: "ui-dark" }];

    expect(surfaces.flatMap(findUnreadable)).toEqual([]);
  },
);
