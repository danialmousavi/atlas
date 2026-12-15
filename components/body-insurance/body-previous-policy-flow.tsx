"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  InsuranceQuoteActions,
  InsuranceQuoteCard,
} from "@/components/ui/insurance/insurance-quote-card";
import { InsuranceQuoteChoices } from "@/components/ui/insurance/insurance-quote-choices";
import { InsuranceQuoteSelect } from "@/components/ui/insurance/insurance-quote-field";
import {
  InsuranceQuoteJalaliDate,
  type QuoteJalaliDate,
} from "@/components/ui/insurance/insurance-quote-jalali-date";
import { bodyAssets } from "@/config/body-insurance";
import { bodyNoClaimOptions, previousInsurers } from "@/config/body-quote";
import {
  confirmBodyValuation,
  selectConfirmedBodyValuation,
  type BodyVehicleValueDraft,
} from "@/store/features/body-insurance/body-quote-slice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { BodyVehicleValueForm } from "./body-vehicle-value-form";
import styles from "./body-quote.module.css";

const descriptions = {
  ownership: "آیا تا به‌حال برای این خودرو بیمه بدنه داشته‌اید؟",
  previous: "اطلاعات بیمه بدنه قبلی خودرو را وارد کنید",
  claims: "آیا از آخرین بیمه بدنه خودرو خسارت گرفته‌اید؟",
  value: "ارزش روز خودرو را وارد کنید",
};

const ownershipChoices = [
  { value: "yes", label: "بله، داشته‌ام", description: "بیمه‌نامه به نام مالک فعلی است." },
  {
    value: "no",
    label: "خیر، نداشته‌ام",
    description: "تا به‌حال بیمه بدنه نداشته‌ام یا بیمه‌نامه به نام فرد دیگری است.",
  },
] as const;
const claimChoices = [
  { value: "yes", label: "بله، گرفته‌ام" },
  { value: "no", label: "خیر، نگرفته‌ام" },
] as const;

/** Follow the previous-policy branch through the claim question. */
export function BodyPreviousPolicyFlow({ latestYear }: { latestYear: number }) {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const valuation = useAppSelector(selectConfirmedBodyValuation);
  const [step, setStep] = useState<keyof typeof descriptions>(valuation ? "value" : "ownership");
  const [ownership, setOwnership] = useState<"yes" | "no" | "">(valuation?.ownership ?? "");
  const [insurer, setInsurer] = useState(valuation?.insurer ?? "");
  const [expiry, setExpiry] = useState<QuoteJalaliDate>(
    valuation?.expiry ?? { day: "", month: "", year: "" },
  );
  const [claim, setClaim] = useState<"yes" | "no" | "">(valuation?.claim ?? "");
  const [noClaimYears, setNoClaimYears] = useState(valuation?.noClaimYears ?? "");
  const [vehicleValue, setVehicleValue] = useState<BodyVehicleValueDraft>(
    valuation?.value ?? {
      marketPrice: "",
      hasAccessories: false,
      accessoriesPrice: "",
    },
  );
  const complete = Boolean(insurer && expiry.day && expiry.month && expiry.year);
  const canConfirmClaim = claim === "yes" || (claim === "no" && noClaimYears !== "");

  /** Return one step while retaining previous policy details and answers. */
  function goBack() {
    if (step === "value") {
      setStep(ownership === "no" ? "ownership" : "claims");
      window.scrollTo(0, 0);
    } else if (step === "claims") setStep("previous");
    else if (step === "previous") setStep("ownership");
    else router.push("/body-insurance");
  }

  /** Open the shared valuation step after the relevant branch is complete. */
  function showValue() {
    setStep("value");
    window.scrollTo(0, 0);
  }

  /** Open the price list with the confirmed values kept in memory. */
  function showPrices() {
    dispatch(
      confirmBodyValuation({
        ownership,
        insurer,
        expiry,
        claim,
        noClaimYears,
        value: vehicleValue,
      }),
    );
    router.push("/body-insurance/price-list");
  }

  return (
    <InsuranceQuoteCard
      titleId="body-previous-policy-title"
      title="خرید بیمه بدنه"
      icon={bodyAssets.car}
      description={descriptions[step]}
    >
      {step === "ownership" && (
        <>
          <InsuranceQuoteChoices
            label={descriptions.ownership}
            value={ownership}
            options={ownershipChoices}
            onChange={(answer) => {
              setOwnership(answer);
              if (answer === "no") showValue();
            }}
          />
          <InsuranceQuoteActions
            label="تأیید و ادامه"
            disabled={!ownership}
            onBack={goBack}
            onContinue={() => (ownership === "no" ? showValue() : setStep("previous"))}
          />
        </>
      )}
      {step === "previous" && (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (complete) setStep("claims");
          }}
        >
          <div className={styles.fields}>
            <InsuranceQuoteSelect
              name="previousInsurer"
              label="شرکت بیمه‌گر قبلی"
              emptyLabel="انتخاب کنید"
              options={previousInsurers}
              value={insurer}
              required
              onChange={(event) => setInsurer(event.target.value)}
            />
            <InsuranceQuoteJalaliDate
              label="تاریخ انقضا بیمه‌نامه قبلی"
              value={expiry}
              latestYear={latestYear}
              onChange={setExpiry}
            />
          </div>
          <InsuranceQuoteActions label="تأیید و ادامه" disabled={!complete} onBack={goBack} />
        </form>
      )}
      {step === "claims" && (
        <>
          <InsuranceQuoteChoices
            label={descriptions.claims}
            value={claim}
            options={claimChoices}
            onChange={(answer) => {
              setClaim(answer);
              if (answer === "yes") showValue();
            }}
          />
          {claim === "no" && (
            <div className={styles.noClaimDiscount}>
              <InsuranceQuoteSelect
                name="noClaimYears"
                label="برای محاسبه خودکار تخفیفات جدید، سال‌های عدم خسارت درج‌شده روی آخرین بیمه‌نامه را وارد کنید:"
                emptyLabel="صفر درصد"
                options={bodyNoClaimOptions}
                value={noClaimYears}
                required
                onChange={(event) => setNoClaimYears(event.target.value)}
              />
            </div>
          )}
          <InsuranceQuoteActions
            label="تأیید و ادامه"
            disabled={!canConfirmClaim}
            onBack={goBack}
            onContinue={showValue}
          />
        </>
      )}
      {step === "value" && (
        <BodyVehicleValueForm
          value={vehicleValue}
          onChange={setVehicleValue}
          onBack={goBack}
          onContinue={showPrices}
        />
      )}
    </InsuranceQuoteCard>
  );
}
