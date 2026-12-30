import type { ComponentProps } from "react";

/** Let keyboard users scroll long code samples without moving the page. */
export const CodeBlock = ({ children, ...props }: ComponentProps<"pre">) => (
  // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- a scrollable region needs focus
  <pre {...props} tabIndex={0} aria-label="Code example">
    {children}
  </pre>
);
