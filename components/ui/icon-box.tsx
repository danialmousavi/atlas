import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/cn";

interface IconBoxProps extends ComponentPropsWithoutRef<"span"> {
  size?: "sm" | "md" | "lg" | "xl";
  tone?: "accent" | "orange" | "neutral";
}

const sizes = {
  sm: "size-10 rounded-[14px]",
  md: "size-12 rounded-2xl",
  lg: "size-14 rounded-[18px]",
  xl: "size-20 rounded-[24px]",
};

/** Reusable framed icon; pass an SVG, image, or any other icon as children. */
export function IconBox({ size = "md", tone = "accent", className, ...props }: IconBoxProps) {
  return (
    <span
      {...props}
      className={cn(
        "inline-flex shrink-0 items-center justify-center border border-line bg-surface",
        sizes[size],
        tone === "accent" ? "text-accent" : tone === "orange" ? "text-orange" : "text-ink",
        className,
      )}
    />
  );
}
