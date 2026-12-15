import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/cn";

/** Shared page width and responsive gutters for every section. */
interface ContainerProps extends ComponentPropsWithoutRef<"div"> {
  as?: "div" | "header" | "section" | "footer";
  gutters?: boolean;
}

export function Container({
  as: Tag = "div",
  gutters = true,
  className,
  ...props
}: ContainerProps) {
  return (
    <Tag
      {...props}
      className={cn(
        "mx-auto w-full max-w-(--container-max-width)",
        gutters && "px-5 sm:px-8 lg:px-16",
        className,
      )}
    />
  );
}
