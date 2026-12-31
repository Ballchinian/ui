import { Button, Form, TextField } from "@ethannewiss/ui-react";
import { useState } from "react";

const errors = { fields: { taken: ["That name is taken."] } };

export function TextFieldExamples() {
  const [isRefused, setIsRefused] = useState(false);
  return (
    <Form errors={isRefused ? errors : undefined}>
      <TextField label="With a label" />
      <TextField label="With a description" description="A nickname is fine." />
      <TextField label="With an example inside" placeholder="The Red Lion" />
      <TextField
        defaultValue="Two lines
of text"
        label="On several lines"
        multiline
      />
      <TextField
        defaultValue="Sam"
        label="With an error to show"
        name="taken"
      />
      <TextField defaultValue="Can't be changed" isDisabled label="Disabled" />
      <Button variant="secondary" onPress={() => setIsRefused(!isRefused)}>
        {isRefused ? "Hide the error" : "Show an error"}
      </Button>
    </Form>
  );
}
