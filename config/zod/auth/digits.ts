import { normalizeDigits } from "@/lib/vehicle-quote";

/** Convert localized numerals without stripping invalid characters or leading zeros. */
export function asciiDigits(value: string) {
  return value.replace(/[۰-۹٠-٩]/g, normalizeDigits);
}
