import type { ComponentProps } from "react";

export type QuietTextProps = Omit<ComponentProps<"p">, "className">;

export function QuietText(props: QuietTextProps) {
  return <p {...props} className="ui-quiet-text" />;
}
