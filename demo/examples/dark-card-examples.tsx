import { Button, FormError, Select, TextField } from "@ethannewiss/ui";

const budgets = [
  { id: "10", label: "Up to £10" },
  { id: "20", label: "Up to £20" },
];

export function DarkCardExamples() {
  return (
    <div className="ui-dark demo-card">
      <div className="demo-row">
        <Button>Create</Button>
        <Button variant="secondary">Join</Button>
        <Button variant="quiet">Cancel</Button>
      </div>
      <TextField
        description="A nickname is fine."
        label="Name on a dark card"
      />
      <Select label="Budget on a dark card" options={budgets} />
      <FormError>We couldn't save this.</FormError>
    </div>
  );
}
