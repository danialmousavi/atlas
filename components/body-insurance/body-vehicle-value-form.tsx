"use client";

import { Switch } from "@/components/ui/switch";
import { InsuranceQuoteActions } from "@/components/ui/insurance/insurance-quote-card";
import { InsuranceQuoteChoices } from "@/components/ui/insurance/insurance-quote-choices";
import { InsuranceQuoteMoney } from "@/components/ui/insurance/insurance-quote-money";
import { formatNumber } from "@/components/ui/price-list/price-list-format";
import type { BodyVehicleValueDraft } from "@/store/features/body-insurance/body-quote-slice";
import styles from "./body-quote.module.css";

const suggestions = [
  { value: "2000000000", description: "بالاترین قیمت" },
  { value: "1500000000", description: "پایین‌ترین قیمت" },
].map((item) => ({ ...item, label: `${formatNumber(Number(item.value))} تومان` }));

/** Collect the vehicle value and an optional value for non-factory accessories. */
export function BodyVehicleValueForm({
  value,
  onChange,
  onBack,
  onContinue,
}: {
  value: BodyVehicleValueDraft;
  onChange: (value: BodyVehicleValueDraft) => void;
  onBack: () => void;
  onContinue: () => void;
}) {
  const complete =
    Number(value.marketPrice) > 0 && (!value.hasAccessories || Number(value.accessoriesPrice) > 0);

  /** Update the edited values without changing other fields. */
  function update(fields: Partial<BodyVehicleValueDraft>) {
    onChange({ ...value, ...fields });
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (complete) onContinue();
      }}
    >
      <div className={styles.vehicleValue}>
        <InsuranceQuoteMoney
          label="ارزش روز خودرو به تومان"
          placeholder="ارزش روز خودرو"
          name="marketPrice"
          unit="تومان"
          value={value.marketPrice}
          onChange={(marketPrice) => update({ marketPrice })}
        />
        <div className={styles.valueSuggestions}>
          <h2>قیمت پیشنهادی</h2>
          <InsuranceQuoteChoices
            label="قیمت پیشنهادی خودرو"
            columns={2}
            options={suggestions}
            value={value.marketPrice}
            onChange={(marketPrice) => update({ marketPrice })}
          />
        </div>
        <div className={styles.accessories}>
          <label className={styles.accessoriesToggle}>
            <Switch
              checked={value.hasAccessories}
              onChange={(event) => update({ hasAccessories: event.target.checked })}
            />
            <span>لوازم غیرفابریک دارم (مثلاً مانیتور، رینگ، سیستم صوتی و...)</span>
          </label>
          {value.hasAccessories && (
            <InsuranceQuoteMoney
              label="ارزش لوازم غیرفابریک"
              placeholder="ارزش لوازم غیرفابریک"
              name="accessoriesPrice"
              unit="تومان"
              value={value.accessoriesPrice}
              onChange={(accessoriesPrice) => update({ accessoriesPrice })}
            />
          )}
        </div>
        <aside className={styles.valueNote}>
          <h2>ارزش واقعی خودرو، مبنای جبران خسارت</h2>
          <p>
            ارزش خودرو باید متناسب با قیمت روز بازار باشد. ثبت مبلغ کمتر ممکن است باعث کاهش خسارت
            دریافتی شود و ثبت مبلغ بیشتر می‌تواند حق بیمه را افزایش دهد.
          </p>
        </aside>
      </div>
      <InsuranceQuoteActions label="تأیید و ادامه" disabled={!complete} onBack={onBack} />
    </form>
  );
}
