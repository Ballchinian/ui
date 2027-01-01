import type { ReactNode } from "react";
import {
  Button as AriaButton,
  type ButtonProps as AriaButtonProps,
} from "react-aria-components";

export type ButtonVariant = "primary" | "secondary" | "quiet" | "danger";

export type ButtonLook = {
  variant?: ButtonVariant | undefined;
  size?: "small" | undefined;
  fullWidth?: boolean | undefined;
};

export type ButtonProps = Omit<AriaButtonProps, "className" | "children"> &
  ButtonLook & { children: ReactNode };

export function Button({ variant, size, fullWidth, ...props }: ButtonProps) {
  return (
    <AriaButton {...props} {...buttonLook({ variant, size, fullWidth })} />
  );
}

export function buttonLook({
  variant = "primary",
  size,
  fullWidth,
}: ButtonLook) {
  return {
    className: "ui-button",
    "data-variant": variant,
    "data-size": size,
    "data-full-width": fullWidth || undefined,
  };
}
