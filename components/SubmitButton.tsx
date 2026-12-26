"use client";
import { useFormStatus } from "react-dom";

/** A submit button that cannot be pressed twice while its form is being sent. */
export function SubmitButton({ busyText, children, ...props }: React.ComponentProps<"button"> & { busyText?: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" {...props} disabled={props.disabled || pending}>
      {pending && busyText ? busyText : children}
    </button>
  );
}
