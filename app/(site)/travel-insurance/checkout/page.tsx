import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TravelCheckout } from "@/components/travel-insurance/checkout/travel-checkout";
import { getDemoTravelOffers } from "@/config/travel-price-list";
import { countTravelers, readDemoTravelQuote } from "@/lib/travel-demo-quote";
import { travelQuoteHref, type TravelSearchParams } from "@/lib/travel-quote-query";

export const metadata: Metadata = { title: "خرید بیمه مسافرتی" };

/** Rebuild the selected offer and trip from the price list URL. */
export default async function TravelCheckoutPage({
  searchParams,
}: {
  searchParams: Promise<TravelSearchParams>;
}) {
  const params = await searchParams;
  const quote = readDemoTravelQuote(params);
  const count = countTravelers(quote.travelers);
  const offers = getDemoTravelOffers(count);
  const offer =
    params.offer === undefined ? offers[0] : offers.find(({ id }) => id === params.offer);
  if (!offer) notFound();

  return (
    <TravelCheckout
      key={travelQuoteHref("/travel-insurance/checkout", quote, offer.id)}
      quote={quote}
      offer={offer}
      pricePerPassenger={offer.price / count}
      resultsHref={travelQuoteHref("/travel-insurance/price-list", quote)}
    />
  );
}
