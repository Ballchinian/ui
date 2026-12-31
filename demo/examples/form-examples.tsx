import {
  Form,
  FormError,
  type FormErrors,
  SubmitButton,
  TextField,
} from "@ethannewiss/ui-react";
import { type FormEvent, useState } from "react";
import { saveName } from "./save-name";

export function FormExamples() {
  return (
    <>
      <PlainForm />
      <Form isPending>
        <SubmitButton>Sending</SubmitButton>
      </Form>
      <FormError>A message about the whole form.</FormError>
    </>
  );
}

function PlainForm() {
  const [errors, setErrors] = useState<FormErrors>();
  const [isPending, setIsPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    setIsPending(true);
    setErrors(await saveName(fields));
    setIsPending(false);
  }

  return (
    <Form
      errors={errors}
      isPending={isPending}
      onSubmit={(event) => void handleSubmit(event)}
    >
      <TextField
        description="Leave it empty to see the browser's check, or enter Sam to see an error from the server."
        isRequired
        label="Name in a plain form"
        name="name"
      />
      <SubmitButton>Save in a plain form</SubmitButton>
    </Form>
  );
}
