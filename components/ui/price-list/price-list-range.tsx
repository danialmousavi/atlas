import type { CSSProperties } from "react";
import { formatNumber } from "./price-list-format";
import type { PriceListFilter } from "./price-list-types";
import styles from "./price-list.module.css";

interface PriceListRangeProps {
  filter: Extract<PriceListFilter, { kind: "minimum" }>;
  value: number;
  onChange: (value: number) => void;
}

/** Reflect the RTL slider value on the striped track while preserving native input controls. */
export function PriceListRange({ filter, value, onChange }: PriceListRangeProps) {
  const { min, max, step, unit, label } = filter;
  const percent = max > min ? (100 * (value - min)) / (max - min) : 0;
  const formatted = `${formatNumber(value)} ${unit}`;

  return (
    <label className={styles.range}>
      <span>{formatted}</span>
      <span
        className={styles.rangeControl}
        dir="rtl"
        style={{ "--range-fill": `${percent}%` } as CSSProperties}
      >
        <span className={styles.rangeTrack} aria-hidden="true" />
        <input
          type="range"
          aria-label={label}
          aria-valuetext={formatted}
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(event) => onChange(event.target.valueAsNumber)}
        />
      </span>
    </label>
  );
}
