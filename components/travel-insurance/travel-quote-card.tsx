"use client";

import { useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  InsuranceQuoteActions,
  InsuranceQuoteCard,
} from "@/components/ui/insurance/insurance-quote-card";
import { travelAssets } from "@/config/travel-assets";
import { travelDurations } from "@/config/travel-quote";
import { travelQuoteHref, type TravelQuote } from "@/lib/travel-quote-query";
import { DestinationPicker } from "./destination-picker";
import { TravelerCountField } from "./traveler-count-field";
import styles from "./travel-quote.module.css";

/** Collect the trip and open its offer list after all fields are filled. */
export function TravelQuoteCard({ initialQuote }: { initialQuote: TravelQuote }) {
  const id = useId();
  const router = useRouter();
  const destinationTrigger = useRef<HTMLButtonElement>(null);
  const [countries, setCountries] = useState(initialQuote.countries);
  const [travelers, setTravelers] = useState(initialQuote.travelers);
  const [duration, setDuration] = useState(initialQuote.duration);
  const total = Object.values(travelers).reduce((sum, count) => sum + count, 0);
  const canSubmit = countries.length > 0 && total > 0 && duration !== "";
  const anyInput = countries.length > 0 || total > 0 || duration !== "";

  return (
    <InsuranceQuoteCard
      titleId="travel-quote-title"
      title="خرید بیمه مسافرتی"
      description="اطلاعات خواسته‌شده را وارد کنید"
      icon={travelAssets.airplane}
    >
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (canSubmit)
            router.push(
              travelQuoteHref("/travel-insurance/price-list", { countries, travelers, duration }),
            );
        }}
      >
        <div className={styles.fields}>
          <DestinationPicker
            id={`${id}-countries`}
            selected={countries}
            onChange={setCountries}
            trigger={destinationTrigger}
          />
          <TravelerCountField
            travelers={travelers}
            onChange={(group, difference) =>
              setTravelers((current) => ({
                ...current,
                [group]: Math.max(0, current[group] + difference),
              }))
            }
          />
          <div>
            <label htmlFor={`${id}-duration`} className={styles.label}>
              مدت سفر
            </label>
            <div className={styles.selectWrap}>
              <select
                id={`${id}-duration`}
                className={styles.select}
                value={duration}
                onChange={(event) => setDuration(event.target.value)}
                required
              >
                <option value="" disabled>
                  انتخاب کنید
                </option>
                {travelDurations.map(({ id, label }) => (
                  <option key={id} value={id}>
                    {label}
                  </option>
                ))}
              </select>
              <span className={styles.chevron} aria-hidden="true" />
            </div>
          </div>
        </div>
        <InsuranceQuoteActions
          label="تأیید و جستجو"
          disabled={!canSubmit}
          onBack={
            anyInput
              ? () => {
                  destinationTrigger.current?.focus();
                  if (destinationTrigger.current?.ariaExpanded === "false")
                    destinationTrigger.current.click();
                }
              : undefined
          }
        />
      </form>
    </InsuranceQuoteCard>
  );
}
