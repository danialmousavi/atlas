import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { AssetImage } from "@/components/ui/asset-image";
import styles from "./checkout.module.css";

/** Render the step navigation and associate submission with its form. */
export function CheckoutActions({
  onBack,
  backHref,
  backLabel = "مرحله قبل",
  backIcon,
  form,
  note,
  disabled,
  submitLabel = "تأیید و ادامه خرید",
  spread,
}: {
  onBack?: () => void;
  backHref?: string;
  backLabel?: string;
  backIcon?: string;
  form: string;
  note?: ReactNode;
  disabled?: boolean;
  submitLabel?: string;
  spread?: boolean;
}) {
  return (
    <div className={styles.actions} data-single={!onBack && !backHref} data-spread={spread}>
      {note && <p className={styles.actionNote}>{note}</p>}
      {backHref && (
        <Button
          href={backHref}
          variant="outline"
          size="sm"
          startIcon={backIcon && <AssetImage src={backIcon} alt="" width={18} height={12} />}
        >
          {backLabel}
        </Button>
      )}
      {onBack && (
        <Button
          variant="outline"
          size="sm"
          startIcon={backIcon && <AssetImage src={backIcon} alt="" width={18} height={12} />}
          onClick={onBack}
        >
          {backLabel}
        </Button>
      )}
      <Button type="submit" form={form} size="sm" disabled={disabled} className={styles.primary}>
        {submitLabel}
      </Button>
    </div>
  );
}
