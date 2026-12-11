import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export type ButtonVariant =
  | "solid"
  | "outline"
  | "ghost"
  | "solid-light"
  | "outline-light"
  | "danger-light";

export type ButtonSize = "sm" | "md";

/* Site variants are driven by the semantic theme tokens (ink / fg / accent),
   so they follow the light and dark themes automatically. */
const siteVariants: Record<string, string> = {
  solid: "bg-accent text-ink hover:bg-fg",
  outline: "border border-fg/25 text-fg hover:border-accent/70 hover:text-accent",
  ghost: "text-fg/70 hover:text-fg",
};

/* Panel variants keep the compact shadcn-style look across the admin
   cartables while following the same theme tokens. */
const panelVariants: Record<string, string> = {
  "solid-light": "bg-fg text-ink hover:bg-fg/80",
  "outline-light":
    "border border-line text-fg/75 hover:border-fg/60 hover:text-fg",
  "danger-light":
    "border border-rose-500/40 bg-rose-500/10 text-rose-500 dark:text-rose-300 hover:bg-rose-500/20",
};

const siteSizes: Record<ButtonSize, string> = {
  sm: "px-5 py-2.5 text-[11px]",
  md: "px-7 py-3.5 text-xs",
};

const panelSizes: Record<ButtonSize, string> = {
  sm: "px-3 py-1.5 text-sm",
  md: "px-4 py-2 text-sm",
};

export function buttonClass(
  variant: ButtonVariant = "solid",
  size: ButtonSize = "md",
  className?: string
): string {
  const isPanel = variant.endsWith("-light");
  return cn(
    "inline-flex select-none items-center justify-center gap-2 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fg/30 disabled:cursor-not-allowed disabled:opacity-50",
    isPanel
      ? "rounded-md font-medium focus-visible:ring-fg/25"
      : "font-semibold uppercase tracking-[0.18em]",
    isPanel ? panelVariants[variant] : siteVariants[variant],
    isPanel ? panelSizes[size] : siteSizes[size],
    className
  );
}

export function Button({
  variant = "solid",
  size = "md",
  className,
  type = "button",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
}) {
  return (
    <button
      type={type}
      className={buttonClass(variant, size, className)}
      {...props}
    />
  );
}
