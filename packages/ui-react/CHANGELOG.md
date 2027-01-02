# @ethannewiss/ui-react

## 1.3.0

### Minor Changes

- 623a8cc: Choices can be links to other pages, or buttons that change the page at once, as well as answers in a form.

## 1.2.0

### Minor Changes

- 7b93773: Buttons can be an outline or look like underlined text, and can be extra small. A picked choice can have an outline and a tick, not a solid fill. Quiet badges have a fainter outline.

## 1.1.0

### Minor Changes

- ad786a2: Adds messages, choices, folds, pop-up windows, badges, labels in capitals, links to a new tab, skip links and hidden text. Buttons can be small, or a red outline for deleting and cancelling. Hovering over a part in an editor explains what its name does not say.

## 1.0.0

### Major Changes

- The React components have moved here from `@ethannewiss/ui`. They are the same as in its version 0.3.1, so a site only changes the name it installs and imports.
- The tick in a checkbox has the colour of the text in a field, because some sites' button colour is too faint for it.

## Published as @ethannewiss/ui

### 0.3.1

#### Patch Changes

- 12b62b9: A button that was clicked while disabled works on the first click once it is enabled.

### 0.3.0

#### Minor Changes

- dc5da2d: Select opens the browser's own list, which makes a site that uses it about 42 KB smaller. It no longer takes React Aria's other options, such as `disabledKeys`.
- 247c99d: TextField can show a short example inside the empty box, with `placeholder`.

#### Patch Changes

- 5d0f958: One click on a form's button is enough, even when an error message appears or goes and moves the button.

### 0.2.0

#### Minor Changes

- 17eb0c1: New components: Card, Checkbox, CheckboxGroup, QuietText and ButtonRow.
- f8300af: TextField and Select can be marked as optional, and an icon in a button has space beside it.

### 0.1.1

#### Patch Changes

- febef78: Labels, hints and field errors are 16px instead of 14px, the same size as the text in the field.

### 0.1.0

#### Minor Changes

- The first version: Button, TextField, Select, Form, SubmitButton and FormError in one house style. RouterForm and ButtonLink add React Router support. Each site sets eight colours.
