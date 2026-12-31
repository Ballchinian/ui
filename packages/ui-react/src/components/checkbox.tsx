import type { ReactNode } from "react";
import {
  CheckboxGroup as AriaCheckboxGroup,
  type CheckboxGroupProps as AriaCheckboxGroupProps,
  CheckboxButton,
  CheckboxField,
  type CheckboxFieldProps,
} from "react-aria-components";
import {
  FieldDescription,
  FieldErrorText,
  FieldLayout,
  type FieldText,
  useServerErrors,
} from "./field";

export type CheckboxProps = Omit<
  CheckboxFieldProps,
  "className" | "children" | "isIndeterminate"
> & { children: ReactNode; description?: string };

export function Checkbox({ children, description, ...props }: CheckboxProps) {
  const { errors, validation } = useServerErrors(props.name);
  return (
    <CheckboxField {...props} {...validation} className="ui-field">
      <CheckboxButton className="ui-checkbox">
        <span className="ui-checkbox-box">
          <Tick />
        </span>
        {children}
      </CheckboxButton>
      <FieldDescription>{description}</FieldDescription>
      <FieldErrorText errors={errors} />
    </CheckboxField>
  );
}

export type CheckboxGroupProps = Omit<
  AriaCheckboxGroupProps,
  "className" | "children"
> &
  FieldText & { children: ReactNode };

export function CheckboxGroup(props: CheckboxGroupProps) {
  const { label, description, isOptional, children, ...groupProps } = props;
  const { errors, validation } = useServerErrors(props.name);
  return (
    <AriaCheckboxGroup {...groupProps} {...validation} className="ui-field">
      <FieldLayout
        errors={errors}
        label={label}
        {...(description && { description })}
        {...(isOptional && { isOptional })}
      >
        {children}
      </FieldLayout>
    </AriaCheckboxGroup>
  );
}

function Tick() {
  return (
    <svg aria-hidden="true" width="14" height="14" viewBox="0 0 14 14">
      <path
        d="M2.5 7.5l3 3 6-7"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
      />
    </svg>
  );
}
