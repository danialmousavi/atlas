"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { travelCountries } from "@/config/travel-quote";
import { persianDigits } from "@/lib/vehicle-quote";
import styles from "./travel-quote.module.css";

interface DestinationPickerProps {
  id: string;
  selected: readonly string[];
  onChange: (countries: string[]) => void;
  trigger: RefObject<HTMLButtonElement | null>;
}

/** Present destinations as checkboxes and keep selected countries removable. */
export function DestinationPicker({ id, selected, onChange, trigger }: DestinationPickerProps) {
  const field = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const hasOverflow = selected.length > 6;
  const collapsed = hasOverflow && !showAll;
  const visible = collapsed ? selected.slice(0, 3) : selected;

  useEffect(() => {
    if (!open) return;
    /** Dismiss the option list when the pointer leaves the field. */
    function dismiss(event: PointerEvent) {
      if (event.target instanceof Node && !field.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [open]);

  /** Toggle a country without losing the order in which it was selected. */
  function toggle(country: string) {
    onChange(
      selected.includes(country)
        ? selected.filter((item) => item !== country)
        : [...selected, country],
    );
  }

  return (
    <div
      ref={field}
      className={styles.destination}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          event.preventDefault();
          setOpen(false);
          trigger.current?.focus();
        }
      }}
    >
      <label id={`${id}-label`} htmlFor={id} className={styles.label}>
        کشور یا کشورهای مقصد
      </label>
      <div className={styles.destinationControl} data-open={open}>
        {selected.length > 0 && (
          <div className={styles.chips}>
            {visible.map((country) => (
              <button
                type="button"
                key={country}
                className={styles.chip}
                aria-label={`حذف ${country}`}
                onClick={() => toggle(country)}
              >
                {country} <span aria-hidden="true">×</span>
              </button>
            ))}
            {hasOverflow && (
              <button
                type="button"
                className={styles.more}
                aria-expanded={showAll}
                aria-label={showAll ? "نمایش کشورهای کمتر" : "نمایش همهٔ کشورهای انتخاب‌شده"}
                onClick={() => setShowAll(!showAll)}
              >
                {showAll ? (
                  "کمتر"
                ) : (
                  <bdi dir="ltr">+{persianDigits(String(selected.length - 3))}</bdi>
                )}
              </button>
            )}
          </div>
        )}
        {selected.length > 0 && (
          <button
            type="button"
            className={styles.controlIcon}
            aria-label="پاک کردن همهٔ مقصدها"
            onClick={() => {
              onChange([]);
              setShowAll(false);
              trigger.current?.focus();
            }}
          >
            <span aria-hidden="true">×</span>
          </button>
        )}
        <button
          id={id}
          ref={trigger}
          type="button"
          className={selected.length ? styles.controlIcon : styles.emptyTrigger}
          data-open={open}
          aria-labelledby={`${id}-label`}
          aria-controls={`${id}-options`}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {!selected.length && <span>انتخاب کنید</span>}
          <span className={styles.chevron} aria-hidden="true" />
        </button>
      </div>
      <div id={`${id}-options`} className={styles.options} hidden={!open}>
        <fieldset aria-labelledby={`${id}-label`}>
          {travelCountries.map((country) => (
            <label key={country} className={styles.option}>
              <input
                type="checkbox"
                checked={selected.includes(country)}
                onChange={() => toggle(country)}
              />
              {country}
            </label>
          ))}
        </fieldset>
      </div>
    </div>
  );
}
