import { Link, type LinkProps } from "react-router";
import type { ButtonVariant } from "../components/button";

export type ButtonLinkProps = Omit<LinkProps, "className"> & {
  variant?: ButtonVariant;
};

export function ButtonLink({ variant = "primary", ...props }: ButtonLinkProps) {
  return <Link {...props} className="ui-button" data-variant={variant} />;
}
