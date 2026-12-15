import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

export interface BadgeProps extends ComponentProps<"span"> {
  label?: ReactNode;
  tone?: "orange" | "green" | "neutral";
  icon?: ReactNode;
  variant?: "default" | "soft";
}

const tones = {
  orange: "bg-orange-soft text-orange",
  green: "bg-surface-hover text-accent",
  neutral: "bg-slate-100 text-slate-600",
};

export function Badge({
  children,
  label,
  tone = "orange",
  icon,
  variant = "default",
  className,
  ...props
}: BadgeProps) {
  return (
    <span
      {...props}
      className={cn(
        "inline-flex items-center gap-2 rounded-full border py-1.5 pr-3 pl-1.5 text-xs lg:gap-2.5 lg:py-2 lg:pr-4 lg:pl-2 lg:text-sm",
        variant === "soft"
          ? "border-orange/20 bg-orange-soft text-orange"
          : "border-line-subtle bg-surface/85 text-ink",
        className,
      )}
    >
      {icon && <span aria-hidden="true">{icon}</span>}
      <span>{children}</span>
      {label && (
        <span
          className={cn("rounded-full px-2 py-1 text-[10px] lg:px-2.5 lg:text-xs", tones[tone])}
        >
          {label}
        </span>
      )}
    </span>
  );
}
