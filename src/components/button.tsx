import type { ReactNode } from "react";
import {
  Button as AriaButton,
  type ButtonProps as AriaButtonProps,
} from "react-aria-components";

export type ButtonVariant = "primary" | "secondary" | "quiet";

export type ButtonLook = {
  variant?: ButtonVariant | undefined;
  fullWidth?: boolean | undefined;
};

export type ButtonProps = Omit<AriaButtonProps, "className" | "children"> &
  ButtonLook & { children: ReactNode };

export function Button({ variant, fullWidth, ...props }: ButtonProps) {
  return <AriaButton {...props} {...buttonLook({ variant, fullWidth })} />;
}

export function buttonLook({ variant = "primary", fullWidth }: ButtonLook) {
  return {
    className: "ui-button",
    "data-variant": variant,
    "data-full-width": fullWidth || undefined,
  };
}
