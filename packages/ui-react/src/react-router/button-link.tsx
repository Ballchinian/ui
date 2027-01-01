import { Link, type LinkProps } from "react-router";
import { type ButtonLook, buttonLook } from "../components/button";

export type ButtonLinkProps = Omit<LinkProps, "className"> & ButtonLook;

export function ButtonLink({
  variant,
  size,
  fullWidth,
  ...props
}: ButtonLinkProps) {
  return <Link {...props} {...buttonLook({ variant, size, fullWidth })} />;
}
