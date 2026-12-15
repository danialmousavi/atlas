import { Switch } from "@/components/ui/switch";
import { CheckoutField } from "./checkout-field";
import { CheckoutPanel } from "./checkout-panel";
import styles from "./checkout.module.css";

export interface CheckoutDeliveryValue {
  emailEnabled: boolean;
  email: string;
}

/** Show account delivery and an optional email delivery form. */
export function CheckoutDelivery({
  form,
  value,
  icons,
  onChange,
  onContinue,
}: {
  form: string;
  value: CheckoutDeliveryValue;
  icons?: { account?: string; email?: string };
  onChange: (value: CheckoutDeliveryValue) => void;
  onContinue: () => void;
}) {
  return (
    <form
      id={form}
      className={styles.stack}
      onSubmit={(event) => {
        event.preventDefault();
        onContinue();
      }}
    >
      <CheckoutPanel title="دریافت مستقیم از «بیمه‌های من»" icon={icons?.account}>
        <p className={styles.muted}>
          نسخهٔ الکترونیکی بیمه‌نامه از بخش «بیمه‌های من» قابل دریافت است.
        </p>
      </CheckoutPanel>
      <CheckoutPanel
        title="دریافت مستقیم از طریق ایمیل"
        icon={icons?.email}
        action={
          <Switch
            aria-label="دریافت مستقیم از طریق ایمیل"
            checked={value.emailEnabled}
            onChange={(event) => onChange({ ...value, emailEnabled: event.target.checked })}
          />
        }
      >
        {value.emailEnabled && (
          <div className={styles.panelBody}>
            <CheckoutField
              label="ایمیل خود را وارد کنید."
              type="email"
              placeholder="ایمیل"
              autoComplete="email"
              dir="ltr"
              required
              value={value.email}
              onChange={(event) => onChange({ ...value, email: event.target.value })}
            />
          </div>
        )}
      </CheckoutPanel>
    </form>
  );
}
