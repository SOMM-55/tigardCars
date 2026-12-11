import type {
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";
import { cn } from "@/lib/utils";

export type FieldTone = "dark" | "light";

/**
 * All fields share one token-based style that follows the light/dark theme;
 * the legacy `tone` prop is accepted for compatibility but no longer changes
 * the appearance.
 */
export function labelClass(_tone: FieldTone = "dark"): string {
  return "mb-2.5 block text-[11px] font-semibold uppercase tracking-[0.22em] text-fg/50";
}

export function fieldClass(_tone: FieldTone = "dark"): string {
  return "w-full border border-line bg-fg/[0.04] px-4 py-3 text-sm text-fg outline-none transition-colors placeholder:text-fg/35 focus:border-accent/60";
}

export function FieldError({
  tone,
  children,
}: {
  tone?: FieldTone;
  children?: ReactNode;
}) {
  if (!children) return null;
  return <p className="mt-1.5 text-xs text-rose-500 dark:text-rose-400">{children}</p>;
}

export function Input({
  tone,
  className,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { tone?: FieldTone }) {
  return <input className={cn(fieldClass(tone), className)} {...props} />;
}

export function Select({
  tone,
  className,
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement> & { tone?: FieldTone }) {
  return (
    <select
      className={cn(
        fieldClass(tone),
        "cursor-pointer appearance-none bg-[length:10px] bg-[right_1rem_center] bg-no-repeat pr-10",
        className
      )}
      style={{ backgroundImage: "var(--select-arrow)" }}
      {...props}
    >
      {children}
    </select>
  );
}

export function Textarea({
  tone,
  className,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement> & { tone?: FieldTone }) {
  return (
    <textarea className={cn(fieldClass(tone), "min-h-28 resize-y", className)} {...props} />
  );
}
