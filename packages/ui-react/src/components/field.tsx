import { createContext, type ReactNode, useContext } from "react";
import { FieldError, Label, Text } from "react-aria-components";

export type FieldErrors = Record<string, string[]>;
export type FieldText = {
  label: string;
  description?: string;
  /** Only adds "(optional)" to the label. Fields are optional unless `isRequired` is set. */
  isOptional?: boolean;
};

type FieldLayoutProps = FieldText & { errors: string[]; children: ReactNode };

// React Aria clears its own errors on blur, moving the button a click is aimed at.
export const FieldErrorsContext = createContext<FieldErrors>({});

export function useServerErrors(name: string | undefined) {
  const allErrors = useContext(FieldErrorsContext);
  const errors = (name && allErrors[name]) || [];
  // An invalid field under "native" would stop the form from being sent again.
  const validation =
    errors.length > 0
      ? ({ isInvalid: true, validationBehavior: "aria" } as const)
      : {};
  return { errors, validation };
}

export function FieldLayout(props: FieldLayoutProps) {
  const { label, description, isOptional, errors, children } = props;
  return (
    <>
      <Label className="ui-field-label">
        <LabelText label={label} isOptional={isOptional} />
      </Label>
      <FieldDescription>{description}</FieldDescription>
      {children}
      <FieldErrorText errors={errors} />
    </>
  );
}

type LabelTextProps = { label: string; isOptional: boolean | undefined };

export function LabelText({ label, isOptional }: LabelTextProps) {
  return (
    <>
      {label}
      {isOptional && <span className="ui-field-optional"> (optional)</span>}
    </>
  );
}

export function FieldDescription(props: { children: string | undefined }) {
  return props.children ? (
    <Text className="ui-field-description" slot="description">
      {props.children}
    </Text>
  ) : null;
}

export function FieldErrorText({ errors }: { errors: string[] }) {
  return (
    <FieldError className="ui-field-error">
      {errors.length > 0 ? errors.join(" ") : undefined}
    </FieldError>
  );
}
