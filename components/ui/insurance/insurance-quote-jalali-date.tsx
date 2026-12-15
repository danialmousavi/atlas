"use client";

import { jalaaliMonthLength } from "jalaali-js";
import { persianDigits } from "@/lib/vehicle-quote";
import { InsuranceQuoteSelect } from "./insurance-quote-field";
import styles from "./insurance-quote-card.module.css";

export interface QuoteJalaliDate {
  day: string;
  month: string;
  year: string;
}

const months = [
  "فروردین",
  "اردیبهشت",
  "خرداد",
  "تیر",
  "مرداد",
  "شهریور",
  "مهر",
  "آبان",
  "آذر",
  "دی",
  "بهمن",
  "اسفند",
];

/** Keep the day choices valid for the selected Jalali month and year. */
function dayCount({ month, year }: QuoteJalaliDate) {
  return month ? jalaaliMonthLength(Number(year || 1399), Number(month)) : 31;
}

/** Use the native quote dropdowns to enter dates in any order. */
export function InsuranceQuoteJalaliDate({
  label,
  value,
  latestYear,
  onChange,
}: {
  label: string;
  value: QuoteJalaliDate;
  latestYear: number;
  onChange: (value: QuoteJalaliDate) => void;
}) {
  const years = Array.from({ length: Math.max(1, latestYear - 1300 + 1) }, (_, index) => {
    const year = String(latestYear - index);
    return { value: year, label: persianDigits(year) };
  });
  const days = Array.from({ length: dayCount(value) }, (_, index) => {
    const day = String(index + 1);
    return { value: day, label: persianDigits(day) };
  });
  const parts = [
    { key: "day", label: "روز", options: days },
    {
      key: "month",
      label: "ماه",
      options: months.map((month, index) => ({ value: String(index + 1), label: month })),
    },
    { key: "year", label: "سال", options: years },
  ] as const;

  /** Clear a day only when the new month or year makes it invalid. */
  function update(part: keyof QuoteJalaliDate, selection: string) {
    const next = { ...value, [part]: selection };
    if (Number(next.day) > dayCount(next)) next.day = "";
    onChange(next);
  }

  return (
    <fieldset className={styles.quoteDate}>
      <legend>{label}</legend>
      <div>
        {parts.map((part) => (
          <InsuranceQuoteSelect
            key={part.key}
            label={`${part.label} ${label}`}
            hideLabel
            emptyLabel={part.label}
            options={part.options}
            name={part.key}
            value={value[part.key]}
            required
            onChange={(event) => update(part.key, event.target.value)}
          />
        ))}
      </div>
    </fieldset>
  );
}
