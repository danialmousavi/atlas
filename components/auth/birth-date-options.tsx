import { jalaaliMonthLength, toJalaali } from "jalaali-js";
import { persianDigits } from "@/lib/vehicle-quote";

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

interface DateOptionsProps {
  id: string;
  year?: number;
  month?: number;
  day?: number;
  change: (year?: number, month?: number, day?: number) => void;
}

/** Display native date selectors with leap-year-aware day options. */
export function BirthDateOptions({ id, year, month, day, change }: DateOptionsProps) {
  const current = toJalaali(new Date()).jy;
  const firstYear = 1300;
  return (
    <div className="grid grid-cols-3 gap-2 [&>select]:min-h-[42px] [&>select]:min-w-0 [&>select]:rounded-xl [&>select]:border [&>select]:border-neutral-200 [&>select]:px-1">
      <select
        id={id}
        autoFocus
        aria-label="سال تولد"
        value={year || ""}
        onChange={(event) => change(Number(event.target.value), month, day)}
      >
        <option value="">سال</option>
        {Array.from({ length: current - firstYear + 1 }, (_, i) => current - i).map((y) => (
          <option key={y} value={y}>
            {persianDigits(String(y))}
          </option>
        ))}
      </select>
      <select
        aria-label="ماه تولد"
        value={month || ""}
        onChange={(event) => change(year, Number(event.target.value), day)}
      >
        <option value="">ماه</option>
        {months.map((label, index) => (
          <option key={label} value={index + 1}>
            {label}
          </option>
        ))}
      </select>
      <select
        aria-label="روز تولد"
        disabled={!month || !year}
        value={day || ""}
        onChange={(event) => change(year, month, Number(event.target.value))}
      >
        <option value="">روز</option>
        {year && month
          ? Array.from({ length: jalaaliMonthLength(year, month) }, (_, i) => (
              <option key={i} value={i + 1}>
                {persianDigits(String(i + 1))}
              </option>
            ))
          : null}
      </select>
    </div>
  );
}
