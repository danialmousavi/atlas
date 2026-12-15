import { readTravelQuote, type TravelQuote, type TravelSearchParams } from "./travel-quote-query";
import type { TravelerCounts } from "@/config/travel-quote";

const sampleQuote: TravelQuote = {
  countries: ["آلمان", "هلند"],
  travelers: { child: 1, adult: 3, senior: 0, older: 0 },
  duration: "7",
};

/** Count all traveler groups in a trip. */
export function countTravelers(travelers: TravelerCounts) {
  return Object.values(travelers).reduce((sum, count) => sum + count, 0);
}

/** Provide a sample trip when the demo results or checkout are opened directly. */
export function readDemoTravelQuote(params: TravelSearchParams) {
  const quote = readTravelQuote(params);
  return quote.countries.length && countTravelers(quote.travelers) && quote.duration
    ? quote
    : sampleQuote;
}
