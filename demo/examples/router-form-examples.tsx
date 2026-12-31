import {
  type FormErrors,
  SubmitButton,
  TextField,
} from "@ethannewiss/ui-react";
import { RouterForm } from "@ethannewiss/ui-react/react-router";
import { useActionData } from "react-router";

export function RouterFormExamples() {
  const errors = useActionData<FormErrors>();
  return (
    <RouterForm errors={errors}>
      <TextField
        description="Leave it empty or enter Sam to see an error from the server."
        label="Name in a router form"
        name="name"
      />
      <SubmitButton>Save in a router form</SubmitButton>
    </RouterForm>
  );
}
