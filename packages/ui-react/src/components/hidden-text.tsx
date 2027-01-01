import type { ComponentProps } from "react";

export type HiddenTextProps = Omit<ComponentProps<"span">, "className">;

/** Text that only screen readers get. */
export function HiddenText(props: HiddenTextProps) {
  return <span {...props} className="ui-hidden-text" />;
}
