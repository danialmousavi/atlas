import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { AssetImage } from "@/components/ui/asset-image";
import styles from "./checkout.module.css";

/** Render the step navigation and associate submission with its form. */
export function CheckoutActions({
  onBack,
  backIcon,
  form,
  note,
  disabled,
  submitLabel = "تأیید و ادامه خرید",
}: {
  onBack?: () => void;
  backIcon?: string;
  form: string;
  note?: ReactNode;
  disabled?: boolean;
  submitLabel?: string;
}) {
  return (
    <div className={styles.actions} data-single={!onBack}>
      {note && <p className={styles.actionNote}>{note}</p>}
      {onBack && (
        <Button
          variant="outline"
          size="sm"
          startIcon={backIcon && <AssetImage src={backIcon} alt="" width={18} height={12} />}
          onClick={onBack}
        >
          مرحله قبل
        </Button>
      )}
      <Button type="submit" form={form} size="sm" disabled={disabled} className={styles.primary}>
        {submitLabel}
      </Button>
    </div>
  );
}
