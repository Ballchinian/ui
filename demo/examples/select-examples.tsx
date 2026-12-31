import { Button, Form, Select } from "@ethannewiss/ui-react";
import { useState } from "react";

const sizes = [
  { id: "s", label: "Small" },
  { id: "m", label: "Medium" },
  { id: "l", label: "Large" },
];

const errors = { fields: { size: ["That size is sold out."] } };

export function SelectExamples() {
  const [isRefused, setIsRefused] = useState(false);
  return (
    <Form errors={isRefused ? errors : undefined}>
      <Select label="Nothing chosen" options={sizes} />
      <Select
        defaultValue="m"
        description="You can change it later."
        label="With a description"
        options={sizes}
      />
      <Select
        defaultValue="l"
        label="With an error to show"
        name="size"
        options={sizes}
      />
      <Select defaultValue="s" isDisabled label="Disabled" options={sizes} />
      <Button variant="secondary" onPress={() => setIsRefused(!isRefused)}>
        {isRefused ? "Hide the error" : "Show an error"}
      </Button>
    </Form>
  );
}
