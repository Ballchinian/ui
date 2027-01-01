import { SkipLink } from "@ethannewiss/ui-react";
import type { ReactNode } from "react";
import { ButtonExamples } from "./examples/button-examples";
import { CardExample } from "./examples/card-examples";
import { CheckboxExamples } from "./examples/checkbox-examples";
import { ChoiceExamples } from "./examples/choice-examples";
import { DialogExample } from "./examples/dialog-examples";
import { FormExamples } from "./examples/form-examples";
import { RouterFormExamples } from "./examples/router-form-examples";
import { SelectExamples } from "./examples/select-examples";
import {
  FoldExamples,
  MessageExamples,
  SmallTextExamples,
} from "./examples/small-part-examples";
import { TextFieldExamples } from "./examples/text-field-examples";
import { SiteSwitch } from "./site-switch";
import "./demo.css";

export function Demo() {
  return (
    <main className="demo" id="main">
      <SkipLink href="#main">Skip to the content</SkipLink>
      <h1>Component library</h1>
      <SiteSwitch />
      <Section name="Button and ButtonLink">
        <ButtonExamples />
      </Section>
      <Section name="TextField">
        <TextFieldExamples />
      </Section>
      <Section name="Select">
        <SelectExamples />
      </Section>
      <Section name="Checkbox and CheckboxGroup">
        <CheckboxExamples />
      </Section>
      <Section name="Choice and ChoiceGroup">
        <ChoiceExamples />
      </Section>
      <Section name="Form, SubmitButton and FormError">
        <FormExamples />
      </Section>
      <Section name="RouterForm">
        <RouterFormExamples />
      </Section>
      <Section name="Message">
        <MessageExamples />
      </Section>
      <Section name="Dialog">
        <DialogExample />
      </Section>
      <Section name="Fold">
        <FoldExamples />
      </Section>
      <Section name="CapsLabel, Badge and NewTabLink">
        <SmallTextExamples />
      </Section>
      <Section name="Light Card, QuietText and ButtonRow">
        <CardExample />
      </Section>
      <Section name="Dark Card">
        <CardExample variant="dark" />
      </Section>
    </main>
  );
}

function Section({ name, children }: { name: string; children: ReactNode }) {
  return (
    <section aria-label={name}>
      <h2>{name}</h2>
      <div className="demo-examples">{children}</div>
    </section>
  );
}
