import { Link, type LinkProps } from "react-router";

export type ChoiceLinkProps = Omit<LinkProps, "className" | "aria-current"> & {
  /** Marks the link to the page that is open. */
  isCurrent?: boolean | undefined;
};

export function ChoiceLink({ isCurrent, ...props }: ChoiceLinkProps) {
  return (
    <Link
      {...props}
      aria-current={isCurrent ? "page" : undefined}
      className="ui-choice"
    />
  );
}
