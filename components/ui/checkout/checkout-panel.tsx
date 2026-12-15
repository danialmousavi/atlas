import type { ReactNode } from "react";
import { AssetImage } from "@/components/ui/asset-image";
import { IconBox } from "@/components/ui/icon-box";
import { cn } from "@/lib/cn";
import styles from "./checkout.module.css";

/** Provide a shared checkout card with an optional heading, icon and action. */
export function CheckoutPanel({
  title,
  icon,
  action,
  children,
  className,
}: {
  title?: string;
  icon?: string;
  action?: ReactNode;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn(styles.panel, className)}>
      {title && (
        <header className={styles.panelHeading}>
          <h2>
            {icon && (
              <IconBox aria-hidden="true">
                <AssetImage src={icon} width={20} height={20} alt="" />
              </IconBox>
            )}
            {title}
          </h2>
          {action}
        </header>
      )}
      {children}
    </section>
  );
}
