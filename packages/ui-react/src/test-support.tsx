import {
  Form,
  type FormProps,
  Select,
  SubmitButton,
  TextField,
} from "@ethannewiss/ui-react";
import type { FormEvent } from "react";
import { type Locator, page } from "vitest/browser";

type SentFields = Record<string, FormDataEntryValue>;

export function sendTo(send: (fields: SentFields) => void) {
  return (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const { nativeEvent } = event;
    const submitter =
      nativeEvent instanceof SubmitEvent ? nativeEvent.submitter : null;
    send(Object.fromEntries(new FormData(event.currentTarget, submitter)));
  };
}

const sizes = [
  { id: "s", label: "Small" },
  { id: "l", label: "Large" },
];
export const email = page.getByRole("textbox", { name: /Email/ });
export const size = page.getByRole("combobox", { name: /Size/ });
export const save = page.getByRole("button", { name: "Save" });
export const publish = page.getByRole("button", { name: "Publish" });
export const bothFields = [
  { field: "TextField", name: "email", control: email },
  { field: "Select", name: "size", control: size },
];

type OrderFormProps = Omit<FormProps, "children"> & {
  startEmail?: string;
  startSize?: string | null;
};

export function OrderForm({
  startEmail = "a@b.com",
  startSize = "s",
  ...props
}: OrderFormProps) {
  return (
    <Form {...props}>
      <TextField
        label="Email"
        name="email"
        description="We reply here"
        isRequired
        defaultValue={startEmail}
      />
      <Select
        label="Size"
        name="size"
        options={sizes}
        isRequired
        defaultValue={startSize}
      />
      <SubmitButton name="intent" value="save">
        Save
      </SubmitButton>
      <SubmitButton name="intent" value="publish">
        Publish
      </SubmitButton>
    </Form>
  );
}

export function isMarkedInvalid(control: Locator) {
  const element = control.element();
  return (
    element.getAttribute("aria-invalid") === "true" ||
    element.closest("[data-invalid]") !== null
  );
}
