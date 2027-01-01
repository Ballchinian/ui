import {
  Badge,
  Button,
  ButtonRow,
  CapsLabel,
  Card,
  Checkbox,
  CheckboxGroup,
  Choice,
  ChoiceGroup,
  Dialog,
  Fold,
  FormError,
  HiddenText,
  Message,
  NewTabLink,
  QuietText,
  Select,
  SkipLink,
  TextField,
} from "@ethannewiss/ui-react";
import { ButtonLink, RouterForm } from "@ethannewiss/ui-react/react-router";
import { useState } from "react";

const sizes = [{ id: "s", label: "Small" }];

export default function Home() {
  const [isOpen, setIsOpen] = useState(true);
  return (
    <main id="main">
      <SkipLink href="#main">SkipLink</SkipLink>
      <h1>The package loaded</h1>
      <Button>Button</Button>
      <ButtonLink to="/">ButtonLink</ButtonLink>
      <RouterForm>
        <FormError>FormError</FormError>
        <TextField label="TextField" name="text" />
        <Select isOptional label="Select" name="size" options={sizes} />
        <CheckboxGroup label="CheckboxGroup" name="days">
          <Checkbox value="fri">Checkbox</Checkbox>
        </CheckboxGroup>
        <ChoiceGroup label="ChoiceGroup" name="answer">
          <Choice value="yes">Choice</Choice>
        </ChoiceGroup>
      </RouterForm>
      <CapsLabel>CapsLabel</CapsLabel>
      <Message heading="Message" tone="good">
        <Badge>Badge</Badge> <NewTabLink href="/">NewTabLink</NewTabLink>
        <HiddenText>HiddenText</HiddenText>
      </Message>
      <Fold summary="Fold">Inside the fold</Fold>
      <Dialog isOpen={isOpen} title="Dialog" onClose={() => setIsOpen(false)}>
        Inside the dialog
      </Dialog>
      <Card>
        Card
        <QuietText>QuietText</QuietText>
        <ButtonRow>ButtonRow</ButtonRow>
      </Card>
    </main>
  );
}
