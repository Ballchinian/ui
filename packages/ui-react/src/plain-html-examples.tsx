import {
  Button,
  ButtonRow,
  Card,
  Checkbox,
  CheckboxGroup,
  Form,
  FormError,
  QuietText,
  Select,
  SubmitButton,
  TextField,
} from "@ethannewiss/ui-react";
import { type Example, partExamples } from "./plain-html-part-examples";

const sizes = [
  { id: "s", label: "Small" },
  { id: "m", label: "Medium" },
];

export const examples: Example[] = [
  ...partExamples,
  {
    part: "main button",
    react: <Button>Save</Button>,
    html: '<button class="ui-button">Save</button>',
  },
  {
    part: "second button",
    react: <Button variant="secondary">Save</Button>,
    html: '<button class="ui-button" data-variant="secondary">Save</button>',
  },
  {
    part: "quiet button",
    react: <Button variant="quiet">Save</Button>,
    html: '<button class="ui-button" data-variant="quiet">Save</button>',
  },
  {
    part: "full width button",
    react: <Button fullWidth>Save</Button>,
    html: '<button class="ui-button" data-full-width>Save</button>',
  },
  {
    part: "disabled button",
    react: <Button isDisabled>Save</Button>,
    html: '<button class="ui-button" disabled>Save</button>',
  },
  {
    part: "sending form",
    react: (
      <Form isPending>
        <SubmitButton>Save</SubmitButton>
      </Form>
    ),
    html: `<form class="ui-form">
      <button class="ui-button" data-sending>Save</button>
    </form>`,
  },
  {
    part: "text box",
    react: (
      <TextField
        description="A nickname is fine."
        isOptional
        label="Name"
        placeholder="Sam"
      />
    ),
    html: `<div class="ui-field">
      <label class="ui-field-label" for="name">Name<span class="ui-field-optional"> (optional)</span></label>
      <span class="ui-field-description" id="name-hint">A nickname is fine.</span>
      <input class="ui-field-control" id="name" placeholder="Sam" aria-describedby="name-hint">
      <span class="ui-field-error"></span>
    </div>`,
  },
  {
    part: "wrong text box",
    react: (
      <Form errors={{ fields: { name: ["That name is taken."] } }}>
        <TextField defaultValue="Sam" label="Name" name="name" />
      </Form>
    ),
    html: `<form class="ui-form">
      <div class="ui-field">
        <label class="ui-field-label" for="name">Name</label>
        <input class="ui-field-control" id="name" value="Sam" aria-invalid="true" aria-describedby="name-error">
        <span class="ui-field-error" id="name-error">That name is taken.</span>
      </div>
    </form>`,
  },
  {
    part: "disabled text box",
    react: <TextField defaultValue="Sam" isDisabled label="Name" />,
    html: `<div class="ui-field">
      <label class="ui-field-label" for="name">Name</label>
      <input class="ui-field-control" id="name" value="Sam" disabled>
    </div>`,
  },
  {
    part: "text box of several lines",
    react: <TextField defaultValue="Hello" label="Message" multiline />,
    html: `<div class="ui-field">
      <label class="ui-field-label" for="message">Message</label>
      <textarea class="ui-field-control ui-text-area" id="message">Hello</textarea>
    </div>`,
  },
  {
    part: "menu",
    react: <Select defaultValue="m" label="Size" options={sizes} />,
    html: `<div class="ui-field">
      <label class="ui-field-label" for="size">Size</label>
      <div class="ui-select">
        <select class="ui-field-control" id="size">
          <option>Small</option><option selected>Medium</option>
        </select>
      </div>
    </div>`,
  },
  {
    part: "wrong menu",
    react: (
      <Form errors={{ fields: { size: ["Sold out."] } }}>
        <Select defaultValue="m" label="Size" name="size" options={sizes} />
      </Form>
    ),
    html: `<form class="ui-form">
      <div class="ui-field">
        <label class="ui-field-label" for="size">Size</label>
        <div class="ui-select">
          <select class="ui-field-control" id="size" aria-invalid="true" aria-describedby="size-error">
            <option>Small</option><option selected>Medium</option>
          </select>
        </div>
        <span class="ui-field-error" id="size-error">Sold out.</span>
      </div>
    </form>`,
  },
  {
    part: "disabled menu",
    react: <Select defaultValue="m" isDisabled label="Size" options={sizes} />,
    html: `<div class="ui-field">
      <label class="ui-field-label" for="size">Size</label>
      <div class="ui-select">
        <select class="ui-field-control" id="size" disabled>
          <option selected>Medium</option>
        </select>
      </div>
    </div>`,
  },
  {
    part: "checkbox",
    react: <Checkbox description="You can stop them.">Send reminders</Checkbox>,
    html: `<div class="ui-field">
      <label class="ui-checkbox">
        <input class="ui-checkbox-box" type="checkbox" aria-describedby="reminders-hint">
        Send reminders
      </label>
      <span class="ui-field-description" id="reminders-hint">You can stop them.</span>
    </div>`,
  },
  {
    part: "wrong checkbox",
    react: (
      <Form errors={{ fields: { terms: ["Agree to carry on."] } }}>
        <Checkbox name="terms">I agree</Checkbox>
      </Form>
    ),
    html: `<form class="ui-form">
      <div class="ui-field">
        <label class="ui-checkbox">
          <input class="ui-checkbox-box" type="checkbox" aria-invalid="true" aria-describedby="terms-error">
          I agree
        </label>
        <span class="ui-field-error" id="terms-error">Agree to carry on.</span>
      </div>
    </form>`,
  },
  {
    part: "group of checkboxes",
    react: (
      <CheckboxGroup
        defaultValue={["sat"]}
        description="Pick any that suit you."
        label="Days"
      >
        <Checkbox value="fri">Friday</Checkbox>
        <Checkbox value="sat">Saturday</Checkbox>
        <Checkbox isDisabled value="sun">
          Sunday
        </Checkbox>
      </CheckboxGroup>
    ),
    html: `<fieldset class="ui-field" aria-describedby="days-hint">
      <legend class="ui-field-label">Days</legend>
      <span class="ui-field-description" id="days-hint">Pick any that suit you.</span>
      <label class="ui-checkbox"><input class="ui-checkbox-box" type="checkbox"> Friday</label>
      <label class="ui-checkbox"><input class="ui-checkbox-box" type="checkbox" checked> Saturday</label>
      <label class="ui-checkbox"><input class="ui-checkbox-box" type="checkbox" disabled> Sunday</label>
    </fieldset>`,
  },
  ...(["light", "dark"] as const).map((variant) => ({
    part: `${variant} card`,
    react: (
      <Card variant={variant}>
        <QuietText>Less important.</QuietText>
        <Select label="Size" options={sizes} />
        <Checkbox defaultSelected>Remind everyone</Checkbox>
        <FormError>It could not be saved.</FormError>
        <ButtonRow>
          <Button>Create</Button>
          <Button variant="quiet">Cancel</Button>
        </ButtonRow>
      </Card>
    ),
    html: `<div class="ui-card ${variant === "dark" ? "ui-dark" : ""}">
      <p class="ui-quiet-text">Less important.</p>
      <div class="ui-field">
        <label class="ui-field-label" for="size">Size</label>
        <div class="ui-select">
          <select class="ui-field-control" id="size"><option>Choose one</option></select>
        </div>
      </div>
      <div class="ui-field">
        <label class="ui-checkbox"><input class="ui-checkbox-box" type="checkbox" checked> Remind everyone</label>
      </div>
      <p class="ui-form-error" role="alert">It could not be saved.</p>
      <div class="ui-button-row">
        <button class="ui-button">Create</button>
        <button class="ui-button" data-variant="quiet">Cancel</button>
      </div>
    </div>`,
  })),
];
