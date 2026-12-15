import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

interface IconBadgeProps extends ComponentProps<"span"> {
  tone?: "solid" | "glass";
  size?: "md" | "hero";
}

const sizes = {
  md: "size-8 rounded-xl sm:size-10 sm:rounded-[14px] lg:size-12 lg:rounded-2xl",
  hero: "size-10 rounded-[14px] sm:size-[52px] sm:rounded-2xl lg:size-16 lg:rounded-[22px]",
};

export function IconBadge({ tone = "solid", size = "md", className, ...props }: IconBadgeProps) {
  return (
    <span
      {...props}
      className={cn(
        "inline-flex shrink-0 items-center justify-center text-ink shadow-sm",
        sizes[size],
        tone === "solid" ? "bg-surface" : "bg-surface-glass backdrop-blur-[2px]",
        className,
      )}
    />
  );
}
