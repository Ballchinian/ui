# ui

The buttons, text boxes, menus and forms my websites share. Every site has the same shapes, spacing and behaviour, and brings only its own colours. A change made here reaches each site when it takes the new version.

![The same buttons, text boxes and menu three times: in teal on pale grey, in red and gold on cream, and in off-white on navy](docs/house-style.png)

There are two packages. `@ethannewiss/ui` is for sites written in plain HTML. `@ethannewiss/ui-react` is the same look as ready-made React components.

## Setting the colours

Set the site's eight colours in one file. `light-dark()` gives a light and a dark value, and `color-scheme` says which the page uses: `light`, `dark`, or `light dark` to follow the visitor's device.

```css
@layer tokens, base, ui, components, features;

@layer tokens {
  :root,
  .ui-dark {
    color-scheme: light;

    --color-background: light-dark(#f5f0e8, #1b3d36);
    --color-text: light-dark(#1b3d36, #f5f0e8);
    --color-action: #b6393a;
    --color-on-action: #f5f0e8;
    --color-secondary: #e2b360;
    --color-on-secondary: #1b3d36;
    --color-field: #fbf9f6;
    --color-on-field: #1b3d36;
  }
}
```

Light means `#cbcbcb` or lighter, and dark means `#4b4b4b` or darker. Between those greys neither error red is readable, so avoid backgrounds there. For a coloured background, use a [contrast checker](https://webaim.org/resources/contrastchecker/): the reds are `#a3262b` on light and `#ffa39c` on dark, the greens are `#16583a` and `#8fd6a8`, and each needs at least 4.5 to 1.

## Using it with React

It needs React 19. React Aria Components is installed along with it. React Router 8 is only needed for `@ethannewiss/ui-react/react-router`.

```
npm install @ethannewiss/ui-react
```

Load the site's colours, then the library's styles, then use the components.

```tsx
import "./colours.css";
import "@ethannewiss/ui-react/styles.css";
import { Button, Card, TextField } from "@ethannewiss/ui-react";

<Card variant="dark">
  <TextField label="Name" description="A nickname is fine." />
  <Button variant="secondary">Join</Button>
</Card>;
```

## Using it without React

The parts are ordinary HTML with the library's class names, and one small script looks after forms. The [package's own page](packages/ui/README.md) shows how to write each part.

## Features

- **Buttons** come in three strengths: a main one, a second one, and a quiet one that is only text. A red outline marks one that deletes or cancels something, and a small size fits beside text. Any of them can fill the width of the page. A link can look like a button too.
- **Text boxes** have a label, an optional hint and a place for an error. A short example can sit inside the empty box. They can hold one line or several.
- **Checkboxes** work alone, such as for agreeing to terms, or in a group to pick several things.
- **Choices** are rounded buttons for picking one answer or several, such as the days someone is free. They can also be links between pages, or buttons that switch a filter on.
- **Menus** let people pick one option from a list. They open the browser's own list, so a phone shows the picker its owner is used to.
- **Forms** show what went wrong beside the box it belongs to, and move people to the first problem. While a form is sending, a second press does nothing.
- **Cards** group things together on a light or a dark background. On a dark one, everything inside switches to colours that are readable on dark.
- **Messages** tell people something, in the site's colours, in green when it went well or in red when it didn't.
- **Pop-up windows** ask for one decision. Escape closes them, and the keyboard goes back to where it was.
- **Folds** hide a longer explanation until someone opens it.
- **Badges** and **labels in capitals** mark things in a word or two.
- **Links to a new tab** have a small arrow, and say so to screen readers.
- **Skip links** and **hidden text** help people who use a keyboard or a screen reader.
- **Quiet text** is slightly faded, for anything less important.
- **Button rows** keep buttons side by side, and wrap onto a new line on a phone.

## Findings

**One red cannot work everywhere.** Errors should be red on every site. The red that reads well on a cream page almost disappears on a dark green card, with a contrast of about 2 to 1 where the accessibility standard asks for 4.5. The library carries two reds, and picks the one that suits the background.

**A dark card that only broke when published.** Dark cards looked right while I was building them. The tool that prepares a site for publishing rewrites the light and dark colours, and after that a dark card on a light page kept its light colours. Each site now sets its colours on dark cards as well as on the page, and the tests check the finished version.

**Styles that stopped a server.** In my memory site, each component brings its own styles with it. Packaged that way, the library made a site that builds its pages on a server crash as it started. The styles are now one separate file, and every change is tested by installing the package in a small site with a server.

**A focus ring that vanished.** The ring around the selected button was drawn as a shadow. Windows has a high-contrast mode that removes shadows, so people using it could not see where they were. A real outline now appears in that mode.

## Tech stack

- **React** and **TypeScript** for the components
- **React Aria Components** for keyboard, touch and screen reader behaviour
- **CSS** for the look, with no styling library
- **Plain JavaScript** for forms on sites without React
- **Vitest**, **Playwright** and **axe** for tests in a real browser, including accessibility checks
- **tsdown** and **Changesets** to build the packages and number their versions

## What I learnt

No single red is readable on both my light and my dark backgrounds. To meet the accessibility standard, this package has to be told which kind of background it is on.

## Licence

[MIT](LICENSE)
