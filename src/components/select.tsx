import {
  Select as AriaSelect,
  type SelectProps as AriaSelectProps,
  Button,
  ListBox,
  ListBoxItem,
  Popover,
  SelectValue,
} from "react-aria-components";
import { FieldLayout, type FieldText, useServerErrors } from "./field";

const tallestList = 320;

export type SelectOption = { id: string; label: string };

export type SelectProps = Omit<
  AriaSelectProps<SelectOption>,
  "className" | "children" | "placeholder"
> &
  FieldText & { options: SelectOption[] };

export function Select({
  label,
  description,
  isOptional,
  options,
  ...props
}: SelectProps) {
  const { errors, validation } = useServerErrors(props.name);
  return (
    <AriaSelect {...props} {...validation} className="ui-field">
      <FieldLayout
        errors={errors}
        label={label}
        {...(description && { description })}
        {...(isOptional && { isOptional })}
      >
        <Button className="ui-field-control ui-select-button">
          <SelectValue />
          <Arrow />
        </Button>
      </FieldLayout>
      <Popover className="ui-select-options" maxHeight={tallestList}>
        <ListBox items={options}>
          {(option) => (
            <ListBoxItem className="ui-select-option">
              {option.label}
            </ListBoxItem>
          )}
        </ListBox>
      </Popover>
    </AriaSelect>
  );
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
