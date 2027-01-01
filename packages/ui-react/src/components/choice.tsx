import { createContext, type ReactNode, useContext } from "react";
import {
  Checkbox as AriaCheckbox,
  CheckboxGroup as AriaCheckboxGroup,
  type CheckboxGroupProps as AriaCheckboxGroupProps,
  Radio as AriaRadio,
  RadioGroup as AriaRadioGroup,
  type RadioGroupProps as AriaRadioGroupProps,
} from "react-aria-components";
import { FieldLayout, type FieldText, useServerErrors } from "./field";

type OneChoice = Omit<AriaRadioGroupProps, "className" | "children"> & {
  selectionMode?: "single";
};
type ManyChoices = Omit<AriaCheckboxGroupProps, "className" | "children"> & {
  /** Lets people pick several, so the value is a list. */
  selectionMode: "multiple";
};
export type ChoiceGroupProps = (OneChoice | ManyChoices) &
  FieldText & {
    /** `outline` marks a picked answer with a tick and an outline, not a solid fill. */
    variant?: "outline" | undefined;
    children: ReactNode;
  };

export type ChoiceProps = {
  value: string;
  children: ReactNode;
  isDisabled?: boolean;
};

const AllowsManyContext = createContext(false);

export function ChoiceGroup(props: ChoiceGroupProps) {
  const { label, description, isOptional, variant, children, ...groupProps } =
    props;
  const { errors, validation } = useServerErrors(props.name);
  const allowsMany = groupProps.selectionMode === "multiple";
  const layout = (
    <FieldLayout
      errors={errors}
      label={label}
      {...(description && { description })}
      {...(isOptional && { isOptional })}
    >
      <AllowsManyContext value={allowsMany}>
        <div className="ui-choices" data-variant={variant}>
          {children}
        </div>
      </AllowsManyContext>
    </FieldLayout>
  );

  if (groupProps.selectionMode === "multiple") {
    const { selectionMode, ...many } = groupProps;
    return (
      <AriaCheckboxGroup {...many} {...validation} className="ui-field">
        {layout}
      </AriaCheckboxGroup>
    );
  }
  const { selectionMode, ...one } = groupProps;
  return (
    <AriaRadioGroup {...one} {...validation} className="ui-field">
      {layout}
    </AriaRadioGroup>
  );
}

export function Choice(props: ChoiceProps) {
  const Option = useContext(AllowsManyContext) ? AriaCheckbox : AriaRadio;
  return <Option {...props} className="ui-choice" />;
}
