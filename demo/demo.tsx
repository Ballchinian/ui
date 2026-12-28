import type { ReactNode } from "react";
import { ButtonExamples } from "./examples/button-examples";
import { CardExample } from "./examples/card-examples";
import { CheckboxExamples } from "./examples/checkbox-examples";
import { FormExamples } from "./examples/form-examples";
import { RouterFormExamples } from "./examples/router-form-examples";
import { SelectExamples } from "./examples/select-examples";
import { TextFieldExamples } from "./examples/text-field-examples";
import { SiteSwitch } from "./site-switch";
import "./demo.css";

export function Demo() {
  return (
    <main className="demo">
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
      <Section name="Form, SubmitButton and FormError">
        <FormExamples />
      </Section>
      <Section name="RouterForm">
        <RouterFormExamples />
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
