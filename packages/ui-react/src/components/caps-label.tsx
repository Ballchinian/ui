import type { ComponentProps } from "react";

export type CapsLabelProps = Omit<ComponentProps<"p">, "className">;

export function CapsLabel(props: CapsLabelProps) {
  return <p {...props} className="ui-caps-label" />;
}
