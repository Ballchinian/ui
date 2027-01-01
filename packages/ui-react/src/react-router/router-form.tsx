import { type FormEvent, type ReactNode, useState } from "react";
import { useSubmit } from "react-router";
import { Form, type FormErrors } from "../components/form";

export type RouterFormProps = {
  children: ReactNode;
  errors?: FormErrors | undefined;
  /** The route to send to, if it isn't the one the form is on. */
  action?: string;
  /** Runs just before sending, and can change the fields. */
  onSend?: (fields: FormData) => void;
};

export function RouterForm(props: RouterFormProps) {
  const { children, errors, action, onSend } = props;
  const { isPending, send } = useSend();
  const target = action ? { action } : {};

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const { submitter } = event.nativeEvent as SubmitEvent;
    const fields = new FormData(event.currentTarget, submitter);
    onSend?.(fields);
    void send(fields, target);
  }

  return (
    <Form
      {...target}
      errors={errors}
      isPending={isPending}
      method="post"
      validationBehavior="aria"
      onSubmit={handleSubmit}
    >
      {children}
    </Form>
  );
}

function useSend() {
  const submit = useSubmit();
  const [isPending, setIsPending] = useState(false);

  async function send(fields: FormData, target: { action?: string }) {
    setIsPending(true);
    try {
      await submit(fields, { method: "post", ...target });
    } finally {
      setIsPending(false);
    }
  }
  return { isPending, send };
}
