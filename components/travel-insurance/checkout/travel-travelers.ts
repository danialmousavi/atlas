import { travelAgeGroups } from "@/config/travel-quote";
import { emptyBirthDates, type BirthDates } from "@/lib/checkout-birth-date";
import type { TravelQuote } from "@/lib/travel-quote-query";

export const checkoutAgeGroups = [
  ...travelAgeGroups,
  { id: "oldest", label: "از ۷۶ تا ۸۰ سالگی" },
] as const;
export type CheckoutAgeGroup = (typeof checkoutAgeGroups)[number]["id"];

export interface TravelPassenger {
  id: string;
  group: CheckoutAgeGroup;
  gender: string;
  firstName: string;
  lastName: string;
  nationalId: string;
  passport: string;
  visa: string;
  birthDates: BirthDates;
}

/** Create a blank passenger tied to the selected age group. */
export function newPassenger(id: string, group: CheckoutAgeGroup): TravelPassenger {
  return {
    id,
    group,
    gender: "",
    firstName: "",
    lastName: "",
    nationalId: "",
    passport: "",
    visa: "",
    birthDates: emptyBirthDates,
  };
}

/** Restore passenger groups from the quote and leave identity fields blank. */
export function passengersFromQuote(quote: TravelQuote) {
  return travelAgeGroups.flatMap(({ id }) =>
    Array.from({ length: quote.travelers[id] }, (_, index) => newPassenger(`${id}-${index}`, id)),
  );
}

/** Apply the sample checkout code to the simulated price. */
export function travelDemoDiscount(code: string, amount: number) {
  return code.trim().toUpperCase() === "DEMO10" ? Math.round(amount / 10) : 0;
}
