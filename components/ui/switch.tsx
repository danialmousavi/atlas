import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";
import styles from "./switch.module.css";

/** Render a native checkbox with switch semantics and a shared visual style. */
export function Switch({ className, ...props }: Omit<ComponentProps<"input">, "type" | "role">) {
  return (
    <input {...props} type="checkbox" role="switch" className={cn(styles.switch, className)} />
  );
}
