import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type BadgeTone = "gray" | "emerald" | "amber" | "blue" | "rose" | "dark";

const tones: Record<BadgeTone, string> = {
  gray: "border-fg/20 bg-fg/[0.06] text-fg/70",
  emerald:
    "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-300",
  amber: "border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-300",
  blue: "border-blue-500/30 bg-blue-500/10 text-blue-600 dark:text-blue-300",
  rose: "border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-300",
  dark: "border-fg bg-fg text-ink",
};

export function Badge({
  tone = "gray",
  className,
  children,
}: {
  tone?: BadgeTone;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide",
        tones[tone],
        className
      )}
    >
      {children}
    </span>
  );
}

export function statusTone(status: string): BadgeTone {
  switch (status) {
    case "PUBLISHED":
    case "COMPLETED":
    case "DELIVERED":
    case "ACTIVE":
    case "PASS":
      return "emerald";
    case "PENDING":
    case "AWAITING_PARTS":
    case "PAUSED":
      return "amber";
    case "CONFIRMED":
    case "IN_PROGRESS":
    case "APPROVED":
      return "blue";
    case "CONTRACT":
      return "dark";
    case "CANCELLED":
    case "ISSUES":
    case "ENDED":
      return "rose";
    case "NEW":
      return "dark";
    default:
      return "gray";
  }
}
