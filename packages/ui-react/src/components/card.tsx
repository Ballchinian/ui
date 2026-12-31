import type { ComponentProps } from "react";

export type CardProps = Omit<ComponentProps<"div">, "className"> & {
  variant?: "light" | "dark" | undefined;
};

export function Card({ variant = "light", ...props }: CardProps) {
  const className = variant === "dark" ? "ui-card ui-dark" : "ui-card";
  return <div {...props} className={className} />;
}
