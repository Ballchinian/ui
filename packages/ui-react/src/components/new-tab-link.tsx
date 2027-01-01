import type { ComponentProps } from "react";
import { HiddenText } from "./hidden-text";

export type NewTabLinkProps = Omit<
  ComponentProps<"a">,
  "className" | "target"
> & { href: string };

export function NewTabLink({ children, ...props }: NewTabLinkProps) {
  return (
    <a rel="noopener" {...props} className="ui-new-tab-link" target="_blank">
      {children}
      <NewTabMark />
    </a>
  );
}

/** The arrow and its hidden text, for a link of your own. `NewTabLink` already has it. */
export function NewTabMark() {
  return (
    <span className="ui-new-tab-mark">
      <HiddenText> (opens in a new tab)</HiddenText>
    </span>
  );
}
