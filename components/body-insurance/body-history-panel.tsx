"use client";

import { useState, type ReactNode } from "react";
import { AssetImage } from "@/components/ui/asset-image";
import { InsuranceQuoteActions } from "@/components/ui/insurance/insurance-quote-card";
import { InsuranceQuoteSelect } from "@/components/ui/insurance/insurance-quote-field";
import { bodyDiscounts, previousInsurers } from "@/config/body-quote";
import { persianDigits } from "@/lib/vehicle-quote";
import type { BodyPolicyHistory } from "@/lib/body-demo-lookup";
import styles from "./body-quote.module.css";

/** Show the previous insurer, policy dates and both no-claim discounts. */
export function BodyHistoryPanel({
  plate,
  history,
  onBack,
  onContinue,
}: {
  plate: ReactNode;
  history: BodyPolicyHistory;
  onBack: () => void;
  onContinue: () => void;
}) {
  return (
    <>
      <section className={styles.history} aria-label="سابقه بیمه شخص ثالث">
        <div className={styles.insurer}>
          {history.logo && <AssetImage src={history.logo} alt="" width={72} height={32} />}
          <strong>{history.insurer}</strong>
        </div>
        {plate}
        <dl className={styles.historyDates}>
          <div>
            <dt>تاریخ شروع</dt>
            <dd>
              <bdi dir="ltr">{persianDigits(history.start)}</bdi>
            </dd>
          </div>
          <div>
            <dt>تاریخ پایان</dt>
            <dd>
              <bdi dir="ltr">{persianDigits(history.end)}</bdi>
            </dd>
          </div>
        </dl>
        <div className={styles.discounts}>
          <span>{persianDigits(String(history.thirdPartyDiscount))} درصد تخفیف ثالث</span>
          <span>{persianDigits(String(history.driverDiscount))} درصد تخفیف راننده</span>
        </div>
      </section>
      <InsuranceQuoteActions label="تأیید و ادامه" onBack={onBack} onContinue={onContinue} />
    </>
  );
}

/** Provide manual history entry for an unavailable lookup result. */
export function BodyManualHistory({
  onBack,
  onContinue,
  initialHistory,
}: {
  onBack: () => void;
  onContinue: (history: Pick<BodyPolicyHistory, "insurer" | "thirdPartyDiscount">) => void;
  initialHistory?: Pick<BodyPolicyHistory, "insurer" | "thirdPartyDiscount">;
}) {
  const [insurer, setInsurer] = useState(
    previousInsurers.find(({ label }) => label === initialHistory?.insurer)?.value ?? "",
  );
  const [discount, setDiscount] = useState(String(initialHistory?.thirdPartyDiscount ?? 15));
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        const selected = previousInsurers.find(({ value }) => value === insurer);
        if (selected) onContinue({ insurer: selected.label, thirdPartyDiscount: Number(discount) });
      }}
    >
      <div className={styles.fields}>
        <InsuranceQuoteSelect
          label="شرکت بیمه‌گر شخص ثالث"
          options={previousInsurers}
          emptyLabel="انتخاب کنید"
          value={insurer}
          onChange={(event) => setInsurer(event.target.value)}
        />
        <InsuranceQuoteSelect
          label="تخفیف عدم خسارت شخص ثالث"
          options={bodyDiscounts.map((value) => ({
            value: String(value),
            label: `${persianDigits(String(value))} درصد`,
          }))}
          value={discount}
          onChange={(event) => setDiscount(event.target.value)}
        />
      </div>
      <InsuranceQuoteActions label="تأیید و ادامه" onBack={onBack} disabled={!insurer} />
    </form>
  );
}
