import type { ComponentProps } from "react";

type MessageTone =
  | { tone?: undefined; heading?: string }
  | {
      tone: "good" | "error";
      /** Says what happened, for people who can't see the colour. */
      heading: string;
    };

export type MessageProps = Omit<ComponentProps<"div">, "className"> &
  MessageTone;

/** A box for news on the page. For an error in one field, use the field's own error. */
export function Message({ tone, heading, children, ...props }: MessageProps) {
  return (
    <div {...props} className="ui-message" data-tone={tone}>
      {heading && <strong>{heading}</strong>}
      {children}
    </div>
  );
}
