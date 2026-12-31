import {
  Button,
  ButtonRow,
  Card,
  Checkbox,
  CheckboxGroup,
  FormError,
  QuietText,
  Select,
  TextField,
} from "@ethannewiss/ui-react";
import { ButtonLink, RouterForm } from "@ethannewiss/ui-react/react-router";

const sizes = [{ id: "s", label: "Small" }];

export default function Home() {
  return (
    <main>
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
      </RouterForm>
      <Card>
        Card
        <QuietText>QuietText</QuietText>
        <ButtonRow>ButtonRow</ButtonRow>
      </Card>
    </main>
  );
}
