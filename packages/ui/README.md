# @ethannewiss/ui

The house style shared by my websites, for plain HTML. For React components in the same style, use [`@ethannewiss/ui-react`](https://www.npmjs.com/package/@ethannewiss/ui-react).

```
npm install @ethannewiss/ui
```

It has two files. A site without npm can copy them from the package's `dist` folder.

- `styles.css` is the look. First [set the site's colours](https://github.com/Ballchinian/ui#setting-the-colours), then load it.
- `forms.js` looks after forms, and opens pop-ups in older browsers. Load it once, with `<script type="module" src="/forms.js"></script>`.

With a bundler, import both:

```js
import "./colours.css";
import "@ethannewiss/ui/styles.css";
import "@ethannewiss/ui/forms.js";
```

## Writing the parts

The [example page](https://github.com/Ballchinian/ui/blob/main/demo/plain/index.html) has every part to copy from.

```html
<form class="ui-form" method="post">
  <div class="ui-field">
    <label class="ui-field-label" for="email">Email</label>
    <span class="ui-field-description" id="email-hint">We only use it to reply.</span>
    <input class="ui-field-control" id="email" name="email" type="email" required aria-describedby="email-hint">
  </div>
  <div class="ui-field">
    <label class="ui-field-label" for="size">Size</label>
    <div class="ui-select">
      <select class="ui-field-control" id="size" name="size">
        <option>Small</option>
        <option>Large</option>
      </select>
    </div>
  </div>
  <div class="ui-field">
    <label class="ui-checkbox">
      <input class="ui-checkbox-box" type="checkbox" name="terms" required>
      I agree to the terms
    </label>
  </div>
  <button class="ui-button">Send</button>
</form>
```

- A button is the main one unless it has a `data-variant`: `secondary`, `quiet`, `outline`, `link` for underlined text, or `danger` for deleting and cancelling. `data-size="small"` makes it as tall as a text box, and `data-size="extra-small"` is shorter still. `data-full-width` makes it fill the width. The same class makes a link look like a button.
- A card is `ui-card`, and `ui-card ui-dark` is a dark one. Text can be `ui-quiet-text`, and buttons sit side by side in `ui-button-row`.
- A group of checkboxes is a `<fieldset class="ui-field">` with a `<legend class="ui-field-label">`.
- Messages, folds, badges and labels in capitals are `ui-message`, `ui-fold`, `ui-badge` and `ui-caps-label`. A message is green or red with `data-tone="good"` or `data-tone="error"`, and then starts with a heading in `<strong>`, because colour alone doesn't reach everyone.
- A skip link is `ui-skip-link`, and goes first on the page. Text only for screen readers is `ui-hidden-text`.

Choices are radios to pick one, or checkboxes to pick several:

```html
<fieldset class="ui-field">
  <legend class="ui-field-label">Answer</legend>
  <div class="ui-choices">
    <label class="ui-choice"><input type="radio" name="answer" value="yes" required> Coming</label>
    <label class="ui-choice"><input type="radio" name="answer" value="no" required> Can't make it</label>
  </div>
</fieldset>
```

With `data-variant="outline"` on `ui-choices`, a picked answer has an outline and a tick, not a solid fill.

A choice can also be a link to another page, or a button that changes this one. `aria-current` marks the link to the open page, and your script sets `aria-pressed` on a button:

```html
<nav class="ui-choices" aria-label="Order">
  <a class="ui-choice" href="/films?order=new" aria-current="page">Newest first</a>
  <a class="ui-choice" href="/films?order=old">Oldest first</a>
</nav>
<button class="ui-choice" type="button" aria-pressed="false">Free</button>
```

A pop-up is a `<dialog class="ui-dialog">`. `commandfor` names the one to open, and `command` can be `show-modal` or `close`. Browsers from the end of 2025 do this by themselves, and `forms.js` does it in older ones.

```html
<button class="ui-button" type="button" commandfor="cancel" command="show-modal">Cancel film night</button>
<dialog class="ui-dialog" id="cancel" aria-labelledby="cancel-title">
  <h2 class="ui-dialog-title" id="cancel-title">Cancel film night?</h2>
  <form class="ui-button-row" method="dialog">
    <button class="ui-button">Keep it</button>
  </form>
</dialog>
```

## What forms.js does

It works on every `<form class="ui-form">`, including those added to the page later. Without it, forms still work and the browser shows its own messages.

- Wrong answers show the browser's message under their field, and focus moves to the first one.
- To show an error from the server, put `aria-invalid="true"` on the control and the message in a `<span class="ui-field-error">` in the same field.
- A form is only sent once. The pressed button gets `data-sending` until the next page arrives.
- A site that sends a form with its own script sets `data-sending` on the button itself, and removes it afterwards.
- A form that answers with a download needs `target="_blank"`, because no new page arrives to end the sending.
- The browser can't check that at least one checkbox in a group is ticked, so the server has to.
