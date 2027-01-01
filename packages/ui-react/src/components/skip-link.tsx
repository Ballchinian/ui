import type { ComponentProps } from "react";

export type SkipLinkProps = Omit<ComponentProps<"a">, "className"> & {
  href: `#${string}`;
};

export function SkipLink(props: SkipLinkProps) {
  return <a {...props} className="ui-skip-link" />;
}
