"use client";

import type { FormEvent, ReactNode } from "react";
import {
  InsuranceQuoteInput,
  InsuranceQuoteSelect,
} from "@/components/ui/insurance/insurance-quote-field";
import { InsuranceQuoteActions } from "@/components/ui/insurance/insurance-quote-card";
import {
  bodyUses,
  bodyVehicles,
  bodyVehicleTypes,
  type BodyVehicleType,
  type BodyVehicleUse,
} from "@/config/body-quote";
import { normalizeDigits, persianDigits, type VehicleDetails } from "@/lib/vehicle-quote";
import styles from "./body-quote.module.css";

/** Collect the vehicle category, use, plate and owner's national ID. */
export function BodyIdentityForm({
  vehicleType,
  usage,
  nationalId,
  plate,
  ready,
  onType,
  onUsage,
  onNationalId,
  onContinue,
}: {
  vehicleType: BodyVehicleType;
  usage: BodyVehicleUse;
  nationalId: string;
  plate: ReactNode;
  ready: boolean;
  onType: (type: BodyVehicleType) => void;
  onUsage: (usage: BodyVehicleUse) => void;
  onNationalId: (value: string) => void;
  onContinue: () => void;
}) {
  /** Advance only when the plate and owner details pass the demo's format checks. */
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (ready) onContinue();
  }

  return (
    <form onSubmit={submit}>
      <div className={styles.fields}>
        <div className={styles.twoFields}>
          <InsuranceQuoteSelect
            name="vehicleType"
            label="نوع وسیله نقلیه"
            options={bodyVehicleTypes}
            value={vehicleType}
            onChange={(event) => {
              const option = bodyVehicleTypes.find(({ value }) => value === event.target.value);
              if (option) onType(option.value);
            }}
          />
          <InsuranceQuoteSelect
            name="usage"
            label="کاربری"
            options={bodyUses}
            value={usage}
            onChange={(event) => {
              const option = bodyUses.find(({ value }) => value === event.target.value);
              if (option) onUsage(option.value);
            }}
          />
        </div>
        {plate}
        <InsuranceQuoteInput
          name="nationalId"
          label="کد ملی صاحب پلاک"
          placeholder="کد ملی"
          inputMode="numeric"
          autoComplete="off"
          maxLength={10}
          value={persianDigits(nationalId)}
          onChange={(event) => onNationalId(normalizeDigits(event.target.value).slice(0, 10))}
        />
      </div>
      <InsuranceQuoteActions label="مقایسه بیمه‌ها" disabled={!ready} />
    </form>
  );
}

/** Collect the make, model and year before starting the policy lookup. */
export function BodyVehicleForm({
  plate,
  vehicleType,
  details,
  latestYear,
  onChange,
  onBack,
  onContinue,
}: {
  plate: ReactNode;
  vehicleType: BodyVehicleType;
  details: VehicleDetails;
  latestYear: number;
  onChange: (details: VehicleDetails) => void;
  onBack: () => void;
  onContinue: () => void;
}) {
  const brands = bodyVehicles[vehicleType];
  const models = brands[details.brand] ?? [];
  const ready = models.includes(details.model) && details.year !== "";
  const options = (values: readonly string[]) => values.map((value) => ({ value, label: value }));
  const years = Array.from({ length: 41 }, (_, index) => {
    const value = String(latestYear - index);
    return { value, label: persianDigits(value) };
  });

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (ready) onContinue();
      }}
    >
      <div className={styles.fields}>
        {plate}
        <div className={styles.twoFields}>
          <InsuranceQuoteSelect
            name="brand"
            label="برند خودرو"
            value={details.brand}
            options={options(Object.keys(brands))}
            emptyLabel="انتخاب کنید"
            onChange={(event) => onChange({ ...details, brand: event.target.value, model: "" })}
          />
          <InsuranceQuoteSelect
            name="model"
            label="مدل خودرو"
            value={details.model}
            options={options(models)}
            disabled={!details.brand}
            emptyLabel="انتخاب کنید"
            onChange={(event) => onChange({ ...details, model: event.target.value })}
          />
        </div>
        <InsuranceQuoteSelect
          name="year"
          label="سال تولید"
          value={details.year}
          options={years}
          emptyLabel="انتخاب کنید"
          onChange={(event) => onChange({ ...details, year: event.target.value })}
        />
      </div>
      <InsuranceQuoteActions label="تأیید و ادامه" disabled={!ready} onBack={onBack} />
    </form>
  );
}
