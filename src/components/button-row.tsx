import type { ComponentProps } from "react";

export type ButtonRowProps = Omit<ComponentProps<"div">, "className">;

export function ButtonRow(props: ButtonRowProps) {
  return <div {...props} className="ui-button-row" />;
}
