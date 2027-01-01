import type { ComponentProps } from "react";

export type SkipLinkProps = Omit<ComponentProps<"a">, "className"> & {
  href: `#${string}`;
};

/** Lets keyboard users jump past the menu. Put it first on the page. */
export function SkipLink(props: SkipLinkProps) {
  return <a {...props} className="ui-skip-link" />;
}
