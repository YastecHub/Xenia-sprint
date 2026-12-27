"use client";
import { useFormStatus } from "react-dom";

/** A form button that shows it is working from the first tap, and cannot be tapped twice. */
export function SubmitButton({ children, busy, className }: { children: React.ReactNode; busy: string; className: string }) {
  const { pending } = useFormStatus();
  return <button type="submit" className={className} disabled={pending} aria-busy={pending}>{pending ? busy : children}</button>;
}
