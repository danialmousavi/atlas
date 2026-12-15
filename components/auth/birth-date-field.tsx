import { useId, useState } from "react";
import { useField } from "formik";
import { jalaaliMonthLength } from "jalaali-js";
import { persianDigits } from "@/lib/vehicle-quote";
import { cn } from "@/lib/cn";
import { BirthDateOptions } from "./birth-date-options";
import styles from "./auth-form.module.css";

/** Offer valid Jalali dates and clear a selected day if the month becomes shorter. */
export function BirthDateField() {
  const id = useId();
  const [, meta, helpers] = useField<string>("birthDate");
  const [expanded, setExpanded] = useState(false);
  const [year, month, day] = meta.value.split("/").map(Number);
  const error = meta.touched && meta.error;

  /** Store partial selections in the field until all three parts are present. */
  function change(nextYear = 0, nextMonth = 0, nextDay = 0) {
    const last = nextYear && nextMonth ? jalaaliMonthLength(nextYear, nextMonth) : 0;
    const selected = nextDay <= last ? nextDay : 0;
    void helpers.setValue([nextYear, nextMonth, selected].join("/"));
    if (selected) void helpers.setTouched(true, false);
  }

  return (
    <div>
      <label htmlFor={id} className={cn(styles.label, "mb-2 block font-medium")}>
        تاریخ تولد
      </label>
      {!expanded && (
        <button
          type="button"
          id={id}
          aria-expanded={expanded}
          aria-describedby={error ? id + "-error" : undefined}
          onClick={() => setExpanded(!expanded)}
          className={cn(
            styles.input,
            styles.dateButton,
            "flex w-full items-center justify-between rounded-2xl border bg-neutral-50",
            error ? "border-orange" : "border-neutral-200",
          )}
        >
          {day ? (
            <bdi dir="ltr">{persianDigits(meta.value)}</bdi>
          ) : (
            <span className="text-neutral-400">تاریخ تولد</span>
          )}
          <svg
            width="18"
            height="18"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            aria-hidden="true"
            className={expanded ? "rotate-180" : undefined}
          >
            <path d="m5 8 5 5 5-5" />
          </svg>
        </button>
      )}
      {expanded && <BirthDateOptions id={id} year={year} month={month} day={day} change={change} />}
      {error && (
        <p role="alert" id={id + "-error"} className={cn(styles.message, "mt-2 text-orange")}>
          {error}
        </p>
      )}
    </div>
  );
}
