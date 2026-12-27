import type { ReactNode } from "react";
import {
  Button as AriaButton,
  type ButtonProps as AriaButtonProps,
} from "react-aria-components";

export type ButtonVariant = "primary" | "secondary";

export type ButtonProps = Omit<AriaButtonProps, "className" | "children"> & {
  variant?: ButtonVariant;
  children: ReactNode;
};

export function Button({ variant = "primary", ...props }: ButtonProps) {
  return <AriaButton {...props} className="ui-button" data-variant={variant} />;
}
