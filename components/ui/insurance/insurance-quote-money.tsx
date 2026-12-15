"use client";

import { useState } from "react";
import { normalizeDigits, persianDigits } from "@/lib/vehicle-quote";
import { formatNumber } from "@/components/ui/price-list/price-list-format";
import styles from "./insurance-quote-card.module.css";

/** Keep the amount as digits and display localized grouping after editing. */
export function InsuranceQuoteMoney({
  label,
  name,
  placeholder,
  unit,
  value,
  onChange,
}: {
  label: string;
  name: string;
  placeholder?: string;
  unit: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const display = !value ? "" : editing ? persianDigits(value) : formatNumber(Number(value));
  return (
    <label className={styles.field}>
      <span>{label}</span>
      <span className={styles.amount}>
        <input
          name={name}
          inputMode="numeric"
          autoComplete="off"
          placeholder={placeholder}
          className={styles.input}
          value={display}
          onFocus={() => setEditing(true)}
          onBlur={() => setEditing(false)}
          onChange={(event) => onChange(normalizeDigits(event.target.value).slice(0, 15))}
          required
        />
        <span className={styles.amountUnit} aria-hidden="true">
          {unit}
        </span>
      </span>
    </label>
  );
}
