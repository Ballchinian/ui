import {
  TextField as AriaTextField,
  type TextFieldProps as AriaTextFieldProps,
  Input,
  TextArea,
} from "react-aria-components";
import { FieldLayout, type FieldText, useServerErrors } from "./field";

export type TextFieldProps = Omit<
  AriaTextFieldProps,
  "className" | "children"
> &
  FieldText & { multiline?: boolean };

export function TextField({
  label,
  description,
  multiline = false,
  ...props
}: TextFieldProps) {
  const { errors, validation } = useServerErrors(props.name);
  return (
    <AriaTextField {...props} {...validation} className="ui-field">
      <FieldLayout
        errors={errors}
        label={label}
        {...(description && { description })}
      >
        {multiline ? (
          <TextArea className="ui-field-control ui-text-area" />
        ) : (
          <Input className="ui-field-control" />
        )}
      </FieldLayout>
    </AriaTextField>
  );
}
