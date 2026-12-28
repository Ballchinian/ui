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
  FieldText & { multiline?: boolean; placeholder?: string };

export function TextField({
  label,
  description,
  isOptional,
  multiline = false,
  placeholder,
  ...props
}: TextFieldProps) {
  const { errors, validation } = useServerErrors(props.name);
  const example = placeholder ? { placeholder } : {};
  return (
    <AriaTextField {...props} {...validation} className="ui-field">
      <FieldLayout
        errors={errors}
        label={label}
        {...(description && { description })}
        {...(isOptional && { isOptional })}
      >
        {multiline ? (
          <TextArea className="ui-field-control ui-text-area" {...example} />
        ) : (
          <Input className="ui-field-control" {...example} />
        )}
      </FieldLayout>
    </AriaTextField>
  );
}
