import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

type ButtonStyleProps = {
  variant?: "primary" | "secondary" | "outline";
  size?: "sm" | "md" | "lg";
  startIcon?: ReactNode;
  endIcon?: ReactNode;
  children: ReactNode;
  className?: string;
};

export type ButtonProps = ButtonStyleProps &
  (
    | ({ href: string } & Omit<ComponentProps<typeof Link>, keyof ButtonStyleProps | "href">)
    | ({ href?: never } & Omit<ComponentProps<"button">, keyof ButtonStyleProps>)
  );

const variants = {
  primary: "button-primary border-transparent text-surface",
  secondary: "border-surface bg-surface text-ink hover:bg-surface-muted",
  outline: "border-line bg-surface-muted text-ink hover:bg-surface-hover",
};
const sizes = {
  sm: "min-h-10 gap-2 rounded-2xl px-4 text-xs lg:min-h-12 lg:px-5 lg:text-sm",
  md: "min-h-12 gap-2.5 rounded-2xl px-5 text-sm lg:min-h-14 lg:gap-3 lg:px-6 lg:text-base",
  lg: "min-h-14 gap-3 rounded-[18px] px-6 text-base lg:min-h-16 lg:px-8",
};

export function Button(props: ButtonProps) {
  const {
    variant = "primary",
    size = "md",
    startIcon,
    endIcon,
    children,
    className,
    ...rest
  } = props;
  const classes = cn(
    "inline-flex shrink-0 items-center justify-center border font-medium transition-[color,background-color,filter] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent disabled:pointer-events-none disabled:opacity-50",
    variants[variant],
    sizes[size],
    className,
  );
  const content = (
    <>
      {startIcon && (
        <span className="inline-flex shrink-0" aria-hidden="true">
          {startIcon}
        </span>
      )}
      <span>{children}</span>
      {endIcon && (
        <span className="inline-flex shrink-0" aria-hidden="true">
          {endIcon}
        </span>
      )}
    </>
  );

  if ("href" in rest && typeof rest.href === "string") {
    return (
      <Link {...(rest as ComponentProps<typeof Link>)} className={classes}>
        {content}
      </Link>
    );
  }
  const buttonProps = rest as ComponentProps<"button">;
  return (
    <button type="button" {...buttonProps} className={classes}>
      {content}
    </button>
  );
}
