import type { Metadata } from "next";
import { PriceList } from "@/components/ui/price-list/price-list";
import { formatNumber } from "@/components/ui/price-list/price-list-format";
import { demoTravelFilters, getDemoTravelOffers } from "@/config/travel-price-list";
import { travelAssets } from "@/config/travel-assets";
import { travelDurations } from "@/config/travel-quote";
import { countTravelers, readDemoTravelQuote } from "@/lib/travel-demo-quote";
import { travelQuoteHref, type TravelSearchParams } from "@/lib/travel-quote-query";

export const metadata: Metadata = { title: "لیست قیمت بیمه مسافرتی" };

/** Adapt trip details and local offers to the shared price list. */
export default async function TravelPriceListPage({
  searchParams,
}: {
  searchParams: Promise<TravelSearchParams>;
}) {
  const quote = readDemoTravelQuote(await searchParams);
  const total = countTravelers(quote.travelers);
  const duration = travelDurations.find(({ id }) => id === quote.duration)?.label ?? "";

  return (
    <PriceList
      title="بیمه مسافرتی"
      offers={getDemoTravelOffers(total).map((offer) => ({
        ...offer,
        orderHref: travelQuoteHref("/travel-insurance/checkout", quote, offer.id),
      }))}
      summary={[
        { label: "کشورهای مقصد", value: quote.countries.join("، ") },
        { label: "تعداد مسافر", value: `${formatNumber(total)} نفر` },
        { label: "مدت سفر", value: duration },
      ]}
      editHref={travelQuoteHref("/travel-insurance", quote)}
      filters={demoTravelFilters}
      resetIcon={travelAssets.trash}
    />
  );
}
