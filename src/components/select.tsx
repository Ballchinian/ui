import { type InvalidEvent, useId, useState } from "react";
import { type FieldText, LabelText, useServerErrors } from "./field";

export type SelectOption = { id: string; label: string };

export type SelectProps = FieldText & {
  options: SelectOption[];
  name?: string;
  value?: string | null;
  defaultValue?: string | null;
  onChange?: (id: string) => void;
  isRequired?: boolean;
  isDisabled?: boolean;
  autoFocus?: boolean;
};

export function Select(props: SelectProps) {
  const { label, description, isOptional, options, name, onChange } = props;
  const { value, defaultValue, isRequired, isDisabled, autoFocus } = props;
  const { error, validation, clearError } = useSelectError(name, isRequired);
  const id = useId();
  const descriptionId = description && `${id}-description`;
  const errorId = error && `${id}-error`;
  const canBeEmpty = isOptional || !(value ?? defaultValue);

  return (
    <div className="ui-field" data-invalid={error ? true : undefined}>
      <label className="ui-field-label" htmlFor={id}>
        <LabelText label={label} isOptional={isOptional} />
      </label>
      {description && (
        <span className="ui-field-description" id={descriptionId}>
          {description}
        </span>
      )}
      <div className="ui-select">
        <select
          {...validation}
          {...(value === undefined
            ? { defaultValue: defaultValue ?? "" }
            : { value: value ?? "" })}
          aria-describedby={
            [descriptionId, errorId].filter(Boolean).join(" ") || undefined
          }
          // biome-ignore lint/a11y/noAutofocus: for a menu that appears when someone asks for it
          autoFocus={autoFocus}
          className="ui-field-control"
          disabled={isDisabled}
          id={id}
          name={name}
          onChange={(event) => {
            clearError();
            onChange?.(event.target.value);
          }}
        >
          {canBeEmpty && <option value="">Choose one</option>}
          {options.map((option) => (
            <option key={option.id} value={option.id}>
              {option.label}
            </option>
          ))}
        </select>
        <Arrow />
      </div>
      {error && (
        <span className="ui-field-error" id={errorId}>
          {error}
        </span>
      )}
    </div>
  );
}

function useSelectError(name?: string, isRequired?: boolean) {
  const { errors } = useServerErrors(name);
  const [browserError, setBrowserError] = useState("");
  const serverError = errors.join(" ");
  const error = serverError || browserError;

  function handleInvalid(event: InvalidEvent<HTMLSelectElement>) {
    event.preventDefault();
    const select = event.currentTarget;
    setBrowserError(select.validationMessage);
    const firstInvalid = select.form?.querySelector(
      ":is(input, select, textarea):invalid",
    );
    if (firstInvalid === select) select.focus();
  }

  const validation = {
    "aria-invalid": error ? true : undefined,
    onInvalid: handleInvalid,
    // An invalid field would stop the form from being sent again.
    required: isRequired && !serverError,
  };
  return { error, validation, clearError: () => setBrowserError("") };
}

function Arrow() {
  return (
    <svg aria-hidden="true" width="12" height="8" viewBox="0 0 12 8">
      <path
        d="M1 1l5 5 5-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      />
    </svg>
  );
}
