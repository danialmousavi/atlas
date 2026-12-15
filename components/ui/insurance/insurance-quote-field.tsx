"use client";

import type { ComponentProps } from "react";
import styles from "./insurance-quote-card.module.css";

interface QuoteSelectProps extends ComponentProps<"select"> {
  label: string;
  hideLabel?: boolean;
  emptyLabel?: string;
  options: readonly { value: string; label: string }[];
}

/** Render a labelled quote selector with the browser's keyboard and mobile support. */
export function InsuranceQuoteSelect({
  label,
  hideLabel,
  emptyLabel,
  options,
  ...props
}: QuoteSelectProps) {
  return (
    <label className={styles.field}>
      <span className={hideLabel ? "sr-only" : undefined}>{label}</span>
      <select {...props} className={styles.select}>
        {emptyLabel && (
          <option value="" disabled>
            {emptyLabel}
          </option>
        )}
        {options.map(({ value, label: option }) => (
          <option key={value} value={value}>
            {option}
          </option>
        ))}
      </select>
    </label>
  );
}

/** Render a labelled text field with the shared quote card styling. */
export function InsuranceQuoteInput({
  label,
  ...props
}: ComponentProps<"input"> & { label: string }) {
  return (
    <label className={styles.field}>
      <span>{label}</span>
      <input {...props} className={styles.input} />
    </label>
  );
}
