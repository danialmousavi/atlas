import {
  travelAgeGroups,
  travelCountries,
  travelDurations,
  type TravelerCounts,
} from "@/config/travel-quote";

export interface TravelQuote {
  countries: string[];
  travelers: TravelerCounts;
  duration: string;
}

export type TravelSearchParams = Record<string, string | string[] | undefined>;

/** Restore recognized trip fields from a results or edit URL. */
export function readTravelQuote(params: TravelSearchParams): TravelQuote {
  const allowed = new Set<string>(travelCountries);
  const countries = [
    ...new Set(
      [params.country]
        .flat()
        .filter(
          (country): country is string => typeof country === "string" && allowed.has(country),
        ),
    ),
  ];
  const count = (id: string) => {
    const value = params[id];
    return typeof value === "string" && /^\d{1,3}$/.test(value) ? Number(value) : 0;
  };
  const duration = travelDurations.find(({ id }) => id === params.duration)?.id ?? "";
  return {
    countries,
    travelers: {
      child: count("child"),
      adult: count("adult"),
      senior: count("senior"),
      older: count("older"),
    },
    duration,
  };
}

/** Encode the trip so refresh, browser Back and editing can restore the same values. */
export function travelQuoteHref(path: string, quote: TravelQuote, offerId?: string) {
  const params = new URLSearchParams();
  quote.countries.forEach((country) => params.append("country", country));
  travelAgeGroups.forEach(({ id }) => {
    if (quote.travelers[id]) params.set(id, String(quote.travelers[id]));
  });
  if (quote.duration) params.set("duration", quote.duration);
  if (offerId) params.set("offer", offerId);
  const query = params.toString();
  return query ? `${path}?${query}` : path;
}
