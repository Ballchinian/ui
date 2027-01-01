import type { ComponentProps } from "react";

export type CardProps = Omit<ComponentProps<"div">, "className"> & {
  /** `dark` also gives everything inside its dark colours. Don't put a light card in a dark one. */
  variant?: "light" | "dark" | undefined;
};

export function Card({ variant = "light", ...props }: CardProps) {
  const className = variant === "dark" ? "ui-card ui-dark" : "ui-card";
  return <div {...props} className={className} />;
}
