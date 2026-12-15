import type { CSSProperties, ReactNode } from "react";
import { Container } from "@/components/layout/container";
import { AssetImage } from "@/components/ui/asset-image";
import { IconBox } from "@/components/ui/icon-box";
import styles from "./checkout.module.css";

interface CheckoutLayoutProps {
  steps: readonly { label: string; icon?: string }[];
  currentStep: number;
  sidebar?: ReactNode;
  children: ReactNode;
  reverse?: boolean;
  selectIcon?: string;
}

/** Share step progress and responsive content positioning across insurance products. */
export function CheckoutLayout({
  steps,
  currentStep,
  sidebar,
  children,
  reverse,
  selectIcon,
}: CheckoutLayoutProps) {
  return (
    <Container
      className={styles.checkout}
      dir="rtl"
      data-select-icon={selectIcon ? "true" : undefined}
      style={
        selectIcon
          ? ({ "--checkout-select-icon": `url("${selectIcon}")` } as CSSProperties)
          : undefined
      }
    >
      <nav aria-label="مراحل خرید">
        <ol className={styles.steps}>
          {steps.map(({ label, icon }, index) => (
            <li
              key={label}
              aria-current={index === currentStep ? "step" : undefined}
              data-reached={index <= currentStep}
            >
              <IconBox className={styles.stepIcon} aria-hidden="true">
                {icon && <AssetImage src={icon} width={20} height={20} alt="" loading="eager" />}
              </IconBox>
              <span>{label}</span>
            </li>
          ))}
        </ol>
      </nav>
      <div className={styles.layout} data-reverse={reverse} data-centered={!sidebar}>
        <div className={styles.main}>{children}</div>
        {sidebar && (
          <aside className={styles.sidebar} aria-label="خلاصه خرید">
            {sidebar}
          </aside>
        )}
      </div>
    </Container>
  );
}
