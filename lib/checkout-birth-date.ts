import { jalaaliMonthLength, toGregorian, toJalaali } from "jalaali-js";

export type Calendar = "gregorian" | "jalali";
export type DateParts = { year: number; month: number; day: number };
export type BirthDates = Record<Calendar, DateParts>;

const emptyDate = { year: 0, month: 0, day: 0 };
export const emptyBirthDates = { gregorian: emptyDate, jalali: emptyDate };

/** Get today's date in either supported calendar. */
export function todayIn(calendar: Calendar): DateParts {
  const today = new Date();
  if (calendar === "gregorian") {
    return { year: today.getFullYear(), month: today.getMonth() + 1, day: today.getDate() };
  }
  const { jy, jm, jd } = toJalaali(today);
  return { year: jy, month: jm, day: jd };
}

/** Offer days before the date is complete and narrow them as the month and year are chosen. */
export function daysIn(calendar: Calendar, year: number, month: number) {
  if (!month) return 31;
  const today = todayIn(calendar);
  if (year === today.year && month > today.month) return 0;
  if (year === today.year && month === today.month) return today.day;
  return calendar === "jalali"
    ? jalaaliMonthLength(year || 1399, month)
    : new Date(year || 2000, month, 0).getDate();
}

/** Convert a complete birthday and discard stale parts when the selected month changes. */
export function updateBirthDate(calendar: Calendar, value: DateParts): BirthDates {
  const today = todayIn(calendar);
  const month = value.year === today.year && value.month > today.month ? 0 : value.month;
  const day = value.day <= daysIn(calendar, value.year, month) ? value.day : 0;
  const input = { ...value, month, day };
  if (!input.year || !input.month || !input.day) return { ...emptyBirthDates, [calendar]: input };

  if (calendar === "jalali") {
    const { gy, gm, gd } = toGregorian(input.year, month, day);
    return { jalali: input, gregorian: { year: gy, month: gm, day: gd } };
  }
  const { jy, jm, jd } = toJalaali(input.year, month, day);
  return { gregorian: input, jalali: { year: jy, month: jm, day: jd } };
}
