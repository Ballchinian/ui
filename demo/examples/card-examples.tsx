import {
  Button,
  ButtonRow,
  Card,
  type CardProps,
  Checkbox,
  FormError,
  QuietText,
  Select,
  TextField,
} from "@ethannewiss/ui-react";

const budgets = [
  { id: "10", label: "Up to £10" },
  { id: "20", label: "Up to £20" },
];

export function CardExample({ variant }: Pick<CardProps, "variant">) {
  return (
    <Card variant={variant}>
      <QuietText>Quiet text, for anything less important.</QuietText>
      <TextField description="A nickname is fine." label="Name" />
      <Select isOptional label="Budget" options={budgets} />
      <Checkbox>Remind everyone</Checkbox>
      <FormError>We couldn't save this.</FormError>
      <ButtonRow>
        <Button>Create</Button>
        <Button variant="secondary">Join</Button>
        <Button variant="quiet">Cancel</Button>
      </ButtonRow>
    </Card>
  );
}
