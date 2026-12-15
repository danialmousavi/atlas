import { useId, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { AssetImage } from "@/components/ui/asset-image";
import { IconBox } from "@/components/ui/icon-box";
import { formatNumber } from "@/components/ui/price-list/price-list-format";
import { CheckoutActions } from "./checkout-actions";
import { CheckoutField } from "./checkout-field";
import { CheckoutPanel } from "./checkout-panel";
import { CheckoutItems } from "./checkout-summary";
import styles from "./checkout.module.css";

interface CheckoutPaymentProps {
  form: string;
  price: number;
  unit?: string;
  icons?: { method?: string; online?: string; discount?: string; details?: string; back?: string };
  discountCode: string;
  onDiscountCodeChange: (value: string) => void;
  resolveDiscount: (code: string, price: number) => number;
  onBack: () => void;
  onConfirm: () => void;
  submitLabel?: string;
  note?: ReactNode;
}

/** Display the payment method, discount field and calculated totals for any product. */
export function CheckoutPayment({
  form,
  price,
  unit = "تومان",
  icons,
  discountCode,
  onDiscountCodeChange,
  resolveDiscount,
  onBack,
  onConfirm,
  submitLabel,
  note = "پرداخت این مرحله برای دمو شبیه‌سازی می‌شود.",
}: CheckoutPaymentProps) {
  const feedbackId = useId();
  const [draft, setDraft] = useState(discountCode);
  const [invalidCode, setInvalidCode] = useState(false);
  const applied = discountCode !== "" && draft === discountCode;
  const discount = Math.min(price, Math.max(0, resolveDiscount(discountCode, price)));
  const payable = price - discount;
  const amount = (value: number) => `${formatNumber(value)} ${unit}`;

  /** Apply only a code accepted by the current product. */
  function applyDiscount() {
    const code = draft.trim();
    const valid = resolveDiscount(code, price) > 0;
    onDiscountCodeChange(valid ? code : "");
    if (valid) setDraft(code);
    setInvalidCode(!valid);
  }

  return (
    <div className={styles.stack}>
      <form
        id={form}
        onSubmit={(event) => {
          event.preventDefault();
          onConfirm();
        }}
      >
        <CheckoutPanel title="روش پرداخت" icon={icons?.method}>
          <label className={styles.paymentMethod}>
            <input type="radio" name="payment-method" value="online" defaultChecked />
            {icons?.online && (
              <IconBox aria-hidden="true">
                <AssetImage src={icons.online} alt="" width={20} height={20} />
              </IconBox>
            )}
            <span>
              پرداخت آنلاین <small>از طریق درگاه‌های بانکی</small>
            </span>
          </label>
        </CheckoutPanel>
      </form>
      <CheckoutPanel
        title="کد تخفیف یا معرف"
        icon={icons?.discount}
        action={
          <form
            className={styles.discount}
            onSubmit={(event) => {
              event.preventDefault();
              applyDiscount();
            }}
          >
            <CheckoutField
              label="کد تخفیف"
              hideLabel
              placeholder="کد تخفیف"
              value={draft}
              dir="ltr"
              aria-invalid={invalidCode}
              aria-describedby={applied || invalidCode ? feedbackId : undefined}
              data-applied={applied}
              onChange={(event) => {
                setDraft(event.target.value);
                setInvalidCode(false);
              }}
            />
            <Button type="submit" variant="outline" size="sm" disabled={!draft.trim() || applied}>
              تأیید
            </Button>
          </form>
        }
      >
        {(applied || invalidCode) && (
          <p
            id={feedbackId}
            role="status"
            className={styles.discountFeedback}
            data-applied={applied}
          >
            {applied ? "✓ کد تخفیف اعمال شد" : "کد تخفیف معتبر نمی‌باشد."}
          </p>
        )}
      </CheckoutPanel>
      <CheckoutPanel title="جزئیات پرداخت" icon={icons?.details}>
        <CheckoutItems
          items={[
            { label: "قیمت بیمه‌نامه", value: amount(price) },
            { label: "تخفیف ویژه شما", value: amount(discount) },
            { label: "مجموع خرید شما", value: amount(payable) },
          ]}
        />
        <div className={styles.payable}>
          <strong>مبلغ قابل پرداخت</strong>
          <strong>{amount(payable)}</strong>
        </div>
      </CheckoutPanel>
      <CheckoutActions
        form={form}
        onBack={onBack}
        backIcon={icons?.back}
        note={note}
        submitLabel={submitLabel}
      />
    </div>
  );
}
