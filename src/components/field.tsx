import { createContext, type ReactNode, useContext } from "react";
import { FieldError, Label, Text } from "react-aria-components";

export type FieldErrors = Record<string, string[]>;
export type FieldText = { label: string; description?: string };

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
  const { label, description, errors, children } = props;
  return (
    <>
      <Label className="ui-field-label">{label}</Label>
      {description && (
        <Text className="ui-field-description" slot="description">
          {description}
        </Text>
      )}
      {children}
      <FieldError className="ui-field-error">
        {errors.length > 0 ? errors.join(" ") : undefined}
      </FieldError>
    </>
  );
}
