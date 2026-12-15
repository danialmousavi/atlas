import { useId } from "react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { formatNumber } from "./price-list-format";
import type { PriceListOffer } from "./price-list-types";
import styles from "./price-list.module.css";

/** Show the selected demo offer before any real ordering integration. */
export function PriceListOrderDialog({
  offer,
  unit,
  onClose,
}: {
  offer: PriceListOffer | null;
  unit: string;
  onClose: () => void;
}) {
  const titleId = useId();
  const descriptionId = useId();
  return (
    <Modal open={offer !== null} onClose={onClose} labelledBy={titleId} describedBy={descriptionId}>
      <div className={styles.orderDialog}>
        <h2 id={titleId}>پیشنهاد انتخاب‌شده</h2>
        <p>{offer && `${offer.provider} · ${formatNumber(offer.price)} ${unit}`}</p>
        <p id={descriptionId}>این مرحله برای دمو است.</p>
        <Button size="sm" variant="outline" onClick={onClose}>
          بازگشت به نتایج
        </Button>
      </div>
    </Modal>
  );
}
