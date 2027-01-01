import type { ComponentProps } from "react";

// WCAG 1.4.1: the heading says in words what the colour shows.
type MessageTone =
  | { tone?: undefined; heading?: string }
  | { tone: "good" | "error"; heading: string };

export type MessageProps = Omit<ComponentProps<"div">, "className"> &
  MessageTone;

export function Message({ tone, heading, children, ...props }: MessageProps) {
  return (
    <div {...props} className="ui-message" data-tone={tone}>
      {heading && <strong>{heading}</strong>}
      {children}
    </div>
  );
}
