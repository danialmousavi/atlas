import { isValidJalaaliDate, toGregorian } from "jalaali-js";
import { z } from "zod";
import { asciiDigits } from "./digits";

/** Compare the Gregorian birthday with the minimum age defined by Atlas. */
function isAdult(value: string) {
  const [year, month, day] = value.split("/").map(Number);
  if (!year || !month || !day || !isValidJalaaliDate(year, month, day)) return false;
  const { gy, gm, gd } = toGregorian(year, month, day);
  return new Date(gy + 18, gm - 1, gd) <= new Date();
}

const nameSchema = z
  .string()
  .trim()
  .min(1, "این فیلد الزامی است.")
  .max(100, "حداکثر ۱۰۰ نویسه وارد کنید.")
  .regex(/^\p{L}[\p{L}\p{M}\u200c'-]*( +\p{L}[\p{L}\p{M}\u200c'-]*)*$/u, "فقط حروف وارد کنید.");

export const registerSchema = z.object({
  firstName: nameSchema,
  lastName: nameSchema,
  nationalId: z
    .string()
    .transform(asciiDigits)
    .pipe(z.string().regex(/^\d{10}$/, "کد ملی باید ۱۰ رقم باشد.")),
  birthDate: z
    .string()
    .min(1, "تاریخ تولد را انتخاب کنید.")
    .refine(isAdult, "برای ثبت‌نام باید حداقل ۱۸ سال داشته باشید."),
});
