"use client";

import Image from "next/image";
import { cn } from "@/lib/cn";
import {
  normalizeDigits,
  persianDigits,
  type PlateDraft,
  type QuoteErrors,
  type VehicleType,
} from "@/lib/vehicle-quote";
import styles from "./third-party-quote.module.css";

export interface LicensePlateInputProps {
  id: string;
  vehicleType: VehicleType;
  frameSrc: string;
  value: PlateDraft;
  letters: readonly string[];
  onChange: (next: PlateDraft) => void;
  errors?: QuoteErrors;
  errorId?: string;
  disabled?: boolean;
  plateClassName?: string;
  hideLabel?: boolean;
}

export function LicensePlateInput({
  id,
  vehicleType,
  frameSrc,
  value,
  letters,
  onChange,
  errors = {},
  errorId,
  disabled,
  plateClassName,
  hideLabel,
}: LicensePlateInputProps) {
  const numericField = (
    field: "first" | "middle" | "region" | "motorcycleNumber",
    label: string,
    placeholder: string,
    length: number,
  ) => (
    <input
      id={`${id}-${field}`}
      name={field}
      aria-label={label}
      aria-invalid={Boolean(errors[field])}
      aria-describedby={errors[field] ? errorId : undefined}
      type="text"
      inputMode="numeric"
      autoComplete="off"
      maxLength={length}
      placeholder={placeholder}
      className={styles.plateField}
      value={persianDigits(value[field])}
      onChange={(event) =>
        onChange({ ...value, [field]: normalizeDigits(event.target.value).slice(0, length) })
      }
    />
  );

  return (
    <fieldset disabled={disabled} className={styles.plateFieldset}>
      <legend className={hideLabel ? "sr-only" : styles.fieldLabel}>
        {vehicleType === "motorcycle" ? "شماره پلاک موتور" : "شماره پلاک"}
      </legend>
      <div
        className={cn(
          styles.plate,
          vehicleType === "motorcycle" && styles.motorcyclePlate,
          plateClassName,
        )}
        dir="ltr"
      >
        <Image src={frameSrc} alt="" width={34} height={48} className={styles.plateFrame} />
        {vehicleType === "motorcycle" ? (
          numericField("motorcycleNumber", "شماره پلاک موتور", "شماره پلاک", 10)
        ) : (
          <>
            {numericField("first", "دو رقم اول پلاک", "۱۲", 2)}
            <span className={styles.letterField}>
              <select
                id={`${id}-letter`}
                name="letter"
                aria-label="حرف پلاک"
                aria-invalid={Boolean(errors.letter)}
                aria-describedby={errors.letter ? errorId : undefined}
                value={value.letter}
                onChange={(event) => onChange({ ...value, letter: event.target.value })}
              >
                {letters.map((letter) => (
                  <option key={letter} value={letter}>
                    {letter}
                  </option>
                ))}
              </select>
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                <path
                  d="m3 4.5 3 3 3-3"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
            {numericField("middle", "سه رقم میانی پلاک", "۳۴۵", 3)}
            <span className={styles.plateDivider} aria-hidden="true" />
            {numericField("region", "کد دو رقمی پلاک", "۶۷", 2)}
          </>
        )}
      </div>
    </fieldset>
  );
}
