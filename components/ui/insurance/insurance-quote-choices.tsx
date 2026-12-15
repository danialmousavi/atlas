"use client";

import { useId } from "react";
import styles from "./insurance-quote-card.module.css";

/** Present mutually exclusive options with native keyboard navigation. */
export function InsuranceQuoteChoices<Value extends string>({
  label,
  value,
  options,
  onChange,
  columns = 1,
}: {
  label: string;
  value: Value | "";
  options: readonly { value: Value; label: string; description?: string }[];
  onChange: (value: Value) => void;
  columns?: 1 | 2;
}) {
  const name = useId();
  return (
    <fieldset className={styles.choices} aria-label={label} data-columns={columns}>
      {options.map((option) => (
        <label key={option.value} className={styles.choice} data-selected={value === option.value}>
          <input
            type="radio"
            name={name}
            value={option.value}
            checked={value === option.value}
            onChange={() => onChange(option.value)}
          />
          <span>
            <strong>{option.label}</strong>
            {option.description && <small>{option.description}</small>}
          </span>
        </label>
      ))}
    </fieldset>
  );
}
