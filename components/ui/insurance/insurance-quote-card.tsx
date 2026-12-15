import type { ReactNode } from "react";
import { AssetImage } from "@/components/ui/asset-image";
import { Button } from "@/components/ui/button";
import { IconBox } from "@/components/ui/icon-box";
import styles from "./insurance-quote-card.module.css";

/** Present a product's quote fields or lookup result inside the shared card. */
export function InsuranceQuoteCard({
  titleId,
  title,
  description,
  icon,
  children,
}: {
  titleId: string;
  title: string;
  description: string;
  icon?: string;
  children: ReactNode;
}) {
  return (
    <div className={styles.card}>
      <header className={styles.heading}>
        <IconBox className={styles.iconBox} aria-hidden="true">
          {icon && <AssetImage src={icon} alt="" width={18} height={18} />}
        </IconBox>
        <h1 id={titleId}>{title}</h1>
        <p>{description}</p>
      </header>
      {children}
    </div>
  );
}

/** Render the current step's primary action and optional previous-step action. */
export function InsuranceQuoteActions({
  label,
  onBack,
  onContinue,
  disabled,
}: {
  label: string;
  onBack?: () => void;
  onContinue?: () => void;
  disabled?: boolean;
}) {
  return (
    <div className={styles.actions}>
      {onBack && (
        <Button
          variant="outline"
          size="sm"
          className={styles.back}
          onClick={onBack}
          startIcon={
            <span className="text-xl" aria-hidden="true">
              →
            </span>
          }
        >
          مرحله قبل
        </Button>
      )}
      <Button
        type={onContinue ? "button" : "submit"}
        onClick={onContinue}
        size="sm"
        className={styles.submit}
        disabled={disabled}
      >
        {label}
      </Button>
    </div>
  );
}
