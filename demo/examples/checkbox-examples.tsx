import { Button, Checkbox, CheckboxGroup, Form } from "@ethannewiss/ui-react";
import { useState } from "react";

const errors = {
  fields: { terms: ["Agree to carry on."], days: ["Pick at least one day."] },
};

export function CheckboxExamples() {
  const [isRefused, setIsRefused] = useState(false);
  return (
    <Form errors={isRefused ? errors : undefined}>
      <Checkbox>Send me reminders</Checkbox>
      <Checkbox defaultSelected description="You can turn this off later.">
        With a description
      </Checkbox>
      <Checkbox isDisabled>Disabled</Checkbox>
      <Checkbox name="terms">With an error to show</Checkbox>
      <CheckboxGroup
        defaultValue={["sat"]}
        description="Pick any that suit you."
        isOptional
        label="In a group"
        name="days"
      >
        <Checkbox value="fri">Friday</Checkbox>
        <Checkbox value="sat">Saturday</Checkbox>
        <Checkbox isDisabled value="sun">
          Sunday
        </Checkbox>
      </CheckboxGroup>
      <Button variant="secondary" onPress={() => setIsRefused(!isRefused)}>
        {isRefused ? "Hide the errors" : "Show the errors"}
      </Button>
    </Form>
  );
}
