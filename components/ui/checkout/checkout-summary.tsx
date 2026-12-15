import type { ReactNode } from "react";
import { AssetImage } from "@/components/ui/asset-image";
import { IconBox } from "@/components/ui/icon-box";
import { CheckoutPanel } from "./checkout-panel";
import styles from "./checkout.module.css";

export interface CheckoutItem {
  label: string;
  value: ReactNode;
}

/** Display label and value pairs from any insurance checkout. */
export function CheckoutItems({
  items,
  className,
}: {
  items: readonly CheckoutItem[];
  className?: string;
}) {
  return (
    <dl className={className ?? styles.items}>
      {items.map(({ label, value }) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Show the chosen policy and display additional facts on demand. */
export function CheckoutSummary({
  provider,
  logo,
  items,
  details,
  detailsIcon,
  preview,
}: {
  provider: string;
  logo?: string;
  items: readonly CheckoutItem[];
  details?: readonly CheckoutItem[];
  detailsIcon?: string;
  preview?: ReactNode;
}) {
  return (
    <CheckoutPanel className={styles.summary}>
      <div className={styles.provider}>
        {logo && (
          <IconBox size="lg" aria-hidden="true">
            <AssetImage src={logo} width={40} height={40} alt="" />
          </IconBox>
        )}
        <strong>{provider}</strong>
      </div>
      {preview && <div className={styles.summaryPreview}>{preview}</div>}
      <CheckoutItems items={items} />
      {details?.length ? (
        <details className={styles.details}>
          <summary>
            جزئیات بیشتر
            {detailsIcon ? (
              <AssetImage
                src={detailsIcon}
                alt=""
                width={20}
                height={38}
                className={styles.detailsIcon}
              />
            ) : (
              <span aria-hidden="true" className={styles.chevron} />
            )}
          </summary>
          <CheckoutItems items={details} />
        </details>
      ) : null}
    </CheckoutPanel>
  );
}
