"use client";

import Image from "next/image";
import { normalizeDigits, persianDigits } from "@/lib/vehicle-quote";
import styles from "./free-zone-plate-input.module.css";

interface FreeZonePlateInputProps {
  value: string;
  onChange: (value: string) => void;
  invalid?: boolean;
  name?: string;
  appearance?: "yellow" | "white";
  disabled?: boolean;
}

/** Shared yellow free-zone plate: five main digits plus a two-digit region code. */
export function FreeZonePlateInput({
  value,
  onChange,
  invalid = false,
  name = "freeZoneNumber",
  appearance = "yellow",
  disabled,
}: FreeZonePlateInputProps) {
  const [storedMain = "", storedRegion = ""] = value.split("-");
  const main = normalizeDigits(storedMain).slice(0, 5);
  const region = normalizeDigits(storedRegion || "70").slice(0, 2);

  const update = (part: "main" | "region", nextValue: string) => {
    const next = normalizeDigits(nextValue).slice(0, part === "main" ? 5 : 2);
    onChange(part === "main" ? `${next}-${region}` : `${main}-${next}`);
  };

  return (
    <div className={styles.container}>
      <div
        className={styles.plate}
        data-appearance={appearance}
        data-invalid={invalid || undefined}
        dir="ltr"
      >
        <Image className={styles.iran} src="/icons/frame.svg" alt="" width={34} height={48} />
        <div className={styles.center}>
          <input
            name={name}
            aria-label="پنج رقم اصلی پلاک منطقه آزاد"
            className={styles.mainInput}
            type="text"
            inputMode="numeric"
            autoComplete="off"
            maxLength={5}
            disabled={disabled}
            value={persianDigits(main)}
            placeholder="۱۲۳۴۵"
            onChange={(event) => update("main", event.target.value)}
          />
          <output className={styles.mainMirror}>{main || "12345"}</output>
        </div>
        <div className={styles.region}>
          <input
            aria-label="دو رقم کد منطقه پلاک منطقه آزاد"
            className={styles.regionInput}
            type="text"
            inputMode="numeric"
            autoComplete="off"
            maxLength={2}
            disabled={disabled}
            value={persianDigits(region)}
            placeholder="۷۰"
            onChange={(event) => update("region", event.target.value)}
          />
          <output className={`${styles.regionInput} ${styles.regionMirror}`}>
            {region || "70"}
          </output>
        </div>
      </div>
    </div>
  );
}
