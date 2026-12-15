import { formatNumber } from "@/components/ui/price-list/price-list-format";
import {
  daysIn,
  todayIn,
  updateBirthDate,
  type BirthDates,
  type Calendar,
} from "@/lib/checkout-birth-date";
import styles from "./checkout.module.css";

const calendars = [
  { id: "gregorian", label: "میلادی" },
  { id: "jalali", label: "شمسی" },
] as const;
const parts = [
  { id: "day", label: "روز" },
  { id: "month", label: "ماه" },
  { id: "year", label: "سال" },
] as const;
const jalaliMonths = [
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
const gregorianMonths = [
  "ژانویه",
  "فوریه",
  "مارس",
  "آوریل",
  "مه",
  "ژوئن",
  "ژوئیه",
  "اوت",
  "سپتامبر",
  "اکتبر",
  "نوامبر",
  "دسامبر",
];

/** Offer two calendar inputs that stay in sync when a complete date is selected. */
export function CheckoutBirthDate({
  value,
  onChange,
  calendar,
  numericMonth,
}: {
  value: BirthDates;
  onChange: (value: BirthDates) => void;
  calendar?: Calendar;
  numericMonth?: boolean;
}) {
  const groups = calendars
    .filter(({ id }) => !calendar || id === calendar)
    .map(({ id, label }) => (
      <DateGroup
        key={id}
        calendar={id}
        label={label}
        numericMonth={numericMonth}
        value={value[id]}
        onChange={(date) => onChange(updateBirthDate(id, date))}
      />
    ));
  return calendar ? groups[0] : <div className={styles.dates}>{groups}</div>;
}

/** Build the selectable date parts for one calendar. */
function DateGroup({
  calendar,
  label,
  value,
  onChange,
  numericMonth,
}: {
  calendar: Calendar;
  label: string;
  value: BirthDates[Calendar];
  onChange: (value: BirthDates[Calendar]) => void;
  numericMonth?: boolean;
}) {
  const today = todayIn(calendar);
  const months = calendar === "jalali" ? jalaliMonths : gregorianMonths;
  const monthCount = value.year === today.year ? today.month : 12;
  const firstYear = Math.min(today.year - 121, value.year || today.year);
  const options = {
    day: Array.from({ length: daysIn(calendar, value.year, value.month) }, (_, index) => ({
      value: index + 1,
      label: formatNumber(index + 1),
    })),
    month: months.slice(0, monthCount).map((month, index) => ({
      value: index + 1,
      label: numericMonth ? formatNumber(index + 1).padStart(2, "۰") : month,
    })),
    year: Array.from({ length: today.year - firstYear + 1 }, (_, index) => ({
      value: today.year - index,
      label: formatNumber(today.year - index),
    })),
  };

  return (
    <fieldset className={styles.dateGroup}>
      <legend>تاریخ تولد ({label})</legend>
      <div>
        {parts.map(({ id, label: part }) => (
          <select
            key={id}
            className={styles.control}
            aria-label={`${part} تولد ${label}`}
            value={value[id] || ""}
            required
            onChange={(event) => onChange({ ...value, [id]: Number(event.target.value) })}
          >
            <option value="" disabled>
              {part}
            </option>
            {options[id].map(({ value: option, label: name }) => (
              <option key={option} value={option}>
                {name}
              </option>
            ))}
          </select>
        ))}
      </div>
    </fieldset>
  );
}
