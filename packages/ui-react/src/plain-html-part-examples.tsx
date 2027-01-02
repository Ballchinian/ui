import {
  Badge,
  Button,
  CapsLabel,
  Choice,
  ChoiceButton,
  ChoiceGroup,
  ChoiceRow,
  Dialog,
  Fold,
  Form,
  HiddenText,
  Message,
  NewTabLink,
  SkipLink,
} from "@ethannewiss/ui-react";
import type { ReactElement } from "react";

export type Example = { part: string; react: ReactElement; html: string };

const noAction = () => undefined;

export const partExamples: Example[] = [
  {
    part: "red button",
    react: <Button variant="danger">Delete</Button>,
    html: '<button class="ui-button" data-variant="danger">Delete</button>',
  },
  ...(["outline", "link"] as const).map((variant) => ({
    part: `${variant} button`,
    react: <Button variant={variant}>Edit</Button>,
    html: `<button class="ui-button" data-variant="${variant}">Edit</button>`,
  })),
  {
    part: "extra small button",
    react: (
      <Button size="extra-small" variant="outline">
        Invite them
      </Button>
    ),
    html: '<button class="ui-button" data-size="extra-small" data-variant="outline">Invite them</button>',
  },
  ...(["primary", "quiet"] as const).map((variant) => ({
    part: `small ${variant} button`,
    react: (
      <Button size="small" variant={variant}>
        Edit
      </Button>
    ),
    html: `<button class="ui-button" data-size="small" data-variant="${variant}">Edit</button>`,
  })),
  {
    part: "message",
    react: <Message>Voting closes on Friday.</Message>,
    html: '<div class="ui-message">Voting closes on Friday.</div>',
  },
  ...(["good", "error"] as const).map((tone) => ({
    part: `${tone} message`,
    react: (
      <Message heading="Your answer" tone={tone}>
        You can change it until Friday.
      </Message>
    ),
    html: `<div class="ui-message" data-tone="${tone}">
      <strong>Your answer</strong>
      You can change it until Friday.
    </div>`,
  })),
  {
    part: "pick one",
    react: (
      <ChoiceGroup defaultValue="yes" description="Just one." label="Answer">
        <Choice value="yes">Coming</Choice>
        <Choice value="maybe">Maybe</Choice>
        <Choice isDisabled value="no">
          Away
        </Choice>
      </ChoiceGroup>
    ),
    html: `<fieldset class="ui-field" aria-describedby="answer-hint">
      <legend class="ui-field-label">Answer</legend>
      <span class="ui-field-description" id="answer-hint">Just one.</span>
      <div class="ui-choices">
        <label class="ui-choice"><input type="radio" name="answer" checked> Coming</label>
        <label class="ui-choice"><input type="radio" name="answer"> Maybe</label>
        <label class="ui-choice"><input type="radio" name="answer" disabled> Away</label>
      </div>
    </fieldset>`,
  },
  {
    part: "outlined choices",
    react: (
      <ChoiceGroup
        defaultValue={["fri"]}
        label="Days"
        selectionMode="multiple"
        variant="outline"
      >
        <Choice value="fri">Friday</Choice>
        <Choice value="sat">Saturday</Choice>
      </ChoiceGroup>
    ),
    html: `<fieldset class="ui-field">
      <legend class="ui-field-label">Days</legend>
      <div class="ui-choices" data-variant="outline">
        <label class="ui-choice"><input type="checkbox" checked> Friday</label>
        <label class="ui-choice"><input type="checkbox"> Saturday</label>
      </div>
    </fieldset>`,
  },
  ...([undefined, "outline"] as const).map((variant) => ({
    part: `${variant ?? "filled"} choice buttons`,
    react: (
      <ChoiceRow variant={variant}>
        <ChoiceButton>Free</ChoiceButton>
        <ChoiceButton defaultSelected>Nearby</ChoiceButton>
        <ChoiceButton isDisabled>Online</ChoiceButton>
      </ChoiceRow>
    ),
    html: `<div class="ui-choices" ${variant ? `data-variant="${variant}"` : ""}>
      <button class="ui-choice" type="button" aria-pressed="false">Free</button>
      <button class="ui-choice" type="button" aria-pressed="true">Nearby</button>
      <button class="ui-choice" type="button" aria-pressed="false" disabled>Online</button>
    </div>`,
  })),
  ...(["single", "multiple"] as const).map((selectionMode) => ({
    part: `wrong ${selectionMode} choice`,
    react: (
      <Form errors={{ fields: { days: ["Pick a day."] } }}>
        <ChoiceGroup label="Days" name="days" selectionMode={selectionMode}>
          <Choice value="fri">Friday</Choice>
          <Choice value="sat">Saturday</Choice>
        </ChoiceGroup>
      </Form>
    ),
    html: `<form class="ui-form">
      <fieldset class="ui-field">
        <legend class="ui-field-label">Days</legend>
        <div class="ui-choices">
          <label class="ui-choice"><input type="${selectionMode === "single" ? "radio" : "checkbox"}" name="days" aria-invalid="true" aria-describedby="days-error"> Friday</label>
          <label class="ui-choice"><input type="${selectionMode === "single" ? "radio" : "checkbox"}" name="days"> Saturday</label>
        </div>
        <span class="ui-field-error" id="days-error">Pick a day.</span>
      </fieldset>
    </form>`,
  })),
  ...[false, true].map((open) => ({
    part: open ? "open fold" : "closed fold",
    react: (
      <Fold open={open} summary="How voting works">
        Everyone picks a day.
      </Fold>
    ),
    html: `<details class="ui-fold" ${open ? "open" : ""}>
      <summary class="ui-fold-summary">How voting works</summary>
      <div class="ui-fold-content">Everyone picks a day.</div>
    </details>`,
  })),
  {
    part: "pop-up",
    react: (
      <Dialog isOpen onClose={noAction} title="Cancel film night?">
        <Button variant="danger">Cancel it</Button>
      </Dialog>
    ),
    html: `<dialog class="ui-dialog" aria-labelledby="cancel-title">
      <h2 class="ui-dialog-title" id="cancel-title">Cancel film night?</h2>
      <button class="ui-button" data-variant="danger">Cancel it</button>
    </dialog>`,
  },
  ...(["primary", "secondary", "quiet"] as const).map((variant) => ({
    part: `${variant} badge`,
    react: <Badge variant={variant}>New</Badge>,
    html: `<span class="ui-badge" data-variant="${variant}">New</span>`,
  })),
  {
    part: "link to a new tab",
    react: <NewTabLink href="#rules">The rules</NewTabLink>,
    html: `<a class="ui-new-tab-link" href="#rules" target="_blank">The rules<span class="ui-new-tab-mark"><span class="ui-hidden-text"> (opens in a new tab)</span></span></a>`,
  },
  {
    part: "label in capitals",
    react: <CapsLabel>Next up</CapsLabel>,
    html: '<p class="ui-caps-label">Next up</p>',
  },
  {
    part: "skip link",
    react: <SkipLink href="#main">Skip to the content</SkipLink>,
    html: '<a class="ui-skip-link" href="#main">Skip to the content</a>',
  },
  {
    part: "hidden text",
    react: <HiddenText>Only heard</HiddenText>,
    html: '<span class="ui-hidden-text">Only heard</span>',
  },
];
