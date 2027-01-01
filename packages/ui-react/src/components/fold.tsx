import type { ComponentProps } from "react";

export type FoldProps = Omit<ComponentProps<"details">, "className"> & {
  summary: string;
};

export function Fold({ summary, children, ...props }: FoldProps) {
  return (
    <details {...props} className="ui-fold">
      <summary className="ui-fold-summary">{summary}</summary>
      <div className="ui-fold-content">{children}</div>
    </details>
  );
}
