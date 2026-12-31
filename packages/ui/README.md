# @ethannewiss/ui

The house style shared by my websites, for plain HTML. For React components in the same style, use [`@ethannewiss/ui-react`](https://www.npmjs.com/package/@ethannewiss/ui-react).

```
npm install @ethannewiss/ui
```

It has two files. A site without npm can copy them from the package's `dist` folder.

- `styles.css` is the look. First [set the site's colours](https://github.com/Ballchinian/ui#setting-the-colours), then load it.
- `forms.js` looks after forms. Load it once, with `<script type="module" src="/forms.js"></script>`.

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

- A button is the main one unless it has `data-variant="secondary"` or `data-variant="quiet"`. `data-full-width` makes it fill the width. The same class makes a link look like a button.
- A card is `ui-card`, and `ui-card ui-dark` is a dark one. Text can be `ui-quiet-text`, and buttons sit side by side in `ui-button-row`.
- A group of checkboxes is a `<fieldset class="ui-field">` with a `<legend class="ui-field-label">`.

## What forms.js does

It works on every `<form class="ui-form">`, including those added to the page later. Without it, forms still work and the browser shows its own messages.

- Wrong answers show the browser's message under their field, and focus moves to the first one.
- To show an error from the server, put `aria-invalid="true"` on the control and the message in a `<span class="ui-field-error">` in the same field.
- A form is only sent once. The pressed button gets `data-sending` until the next page arrives.
- A site that sends a form with its own script sets `data-sending` on the button itself, and removes it afterwards.
- A form that answers with a download needs `target="_blank"`, because no new page arrives to end the sending.
- The browser can't check that at least one checkbox in a group is ticked, so the server has to.
