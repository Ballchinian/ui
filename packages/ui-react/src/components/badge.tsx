import type { ComponentProps } from "react";

export type BadgeProps = Omit<ComponentProps<"span">, "className"> & {
  variant?: "primary" | "secondary" | "quiet";
};

export function Badge({ variant = "secondary", ...props }: BadgeProps) {
  return <span {...props} className="ui-badge" data-variant={variant} />;
}
