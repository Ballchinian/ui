import type { ComponentProps } from "react";
import type { ButtonVariant } from "./button";

export type BadgeProps = Omit<ComponentProps<"span">, "className"> & {
  variant?: Exclude<ButtonVariant, "danger">;
};

export function Badge({ variant = "secondary", ...props }: BadgeProps) {
  return <span {...props} className="ui-badge" data-variant={variant} />;
}
