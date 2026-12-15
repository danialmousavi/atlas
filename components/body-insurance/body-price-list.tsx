"use client";

import { PriceList } from "@/components/ui/price-list/price-list";
import { demoBodyFilters, getDemoBodyOffers } from "@/config/body-price-list";
import { travelAssets } from "@/config/travel-assets";
import { selectConfirmedBodyValuation } from "@/store/features/body-insurance/body-quote-slice";
import { useAppSelector } from "@/store/hooks";

/** Display the body insurance offers with the confirmed values or a direct-entry sample. */
export function BodyPriceList() {
  const valuation = useAppSelector(selectConfirmedBodyValuation)?.value;
  const marketPrice = valuation ? Number(valuation.marketPrice) : 2_000_000_000;
  const accessoriesPrice = valuation?.hasAccessories ? Number(valuation.accessoriesPrice) : 0;

  return (
    <PriceList
      title="بیمه بدنه"
      offers={getDemoBodyOffers(marketPrice, accessoriesPrice)}
      filters={demoBodyFilters}
      resetIcon={travelAssets.trash}
      sortIcon="/icons/body-icons/elements%20(9).svg"
      resultLabel="نتایج"
      pageSize={7}
    />
  );
}
