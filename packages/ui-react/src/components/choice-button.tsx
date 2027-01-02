import type { ComponentProps, ReactNode } from "react";
import {
  ToggleButton as AriaToggleButton,
  type ToggleButtonProps as AriaToggleButtonProps,
} from "react-aria-components";
import type { ChoiceGroupProps } from "./choice";

export type ChoiceRowProps = Omit<ComponentProps<"div">, "className"> &
  Pick<ChoiceGroupProps, "variant">;

/** Holds `ChoiceButton` and `ChoiceLink`. Choices in a form go in a `ChoiceGroup`. */
export function ChoiceRow({ variant, ...props }: ChoiceRowProps) {
  return <div {...props} className="ui-choices" data-variant={variant} />;
}

export type ChoiceButtonProps = Omit<
  AriaToggleButtonProps,
  "className" | "children"
> & { children: ReactNode };

/** Changes the page at once when pressed, such as switching a filter on. */
export function ChoiceButton(props: ChoiceButtonProps) {
  return <AriaToggleButton {...props} className="ui-choice" />;
}
