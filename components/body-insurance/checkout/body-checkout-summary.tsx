import { BodyPlate } from "@/components/body-insurance/body-plate";
import { CheckoutSummary } from "@/components/ui/checkout/checkout-summary";
import { formatNumber } from "@/components/ui/price-list/price-list-format";
import type { PriceListOffer } from "@/components/ui/price-list/price-list-types";
import { travelAssets } from "@/config/travel-assets";
import { useAppSelector } from "@/store/hooks";
import {
  selectConfirmedBodyQuote,
  selectConfirmedBodyValuation,
} from "@/store/features/body-insurance/body-quote-slice";
import type { OwnerValues } from "./body-checkout";

const demoPlate = { first: "12", letter: "ب", middle: "345", region: "67", motorcycleNumber: "" };

/** Display the chosen insurer, confirmed vehicle and owner for both review steps. */
export function BodyCheckoutSummary({
  offer,
  owner,
}: {
  offer: PriceListOffer;
  owner: OwnerValues;
}) {
  const quote = useAppSelector(selectConfirmedBodyQuote);
  const valuation = useAppSelector(selectConfirmedBodyValuation);
  const freeZone = quote?.usage === "free-zone" || quote?.usage === "dotone-taxi";

  return (
    <CheckoutSummary
      provider={`بیمه بدنه ${offer.provider}`}
      logo={offer.logo}
      detailsIcon={travelAssets.checkout.expand}
      preview={
        <BodyPlate
          plate={quote?.plate ?? demoPlate}
          zoneNumber={quote?.zoneNumber ?? ""}
          freeZone={freeZone}
          readOnly
          onPlateChange={() => undefined}
          onZoneChange={() => undefined}
        />
      }
      items={[
        {
          label: "برند / مدل",
          value: quote ? `${quote.details.brand} / ${quote.details.model}` : "جک / J4",
        },
        { label: "نام بیمه‌شونده", value: `${owner.firstName.trim()} ${owner.lastName.trim()}` },
      ]}
      details={[
        {
          label: "تعداد سال عدم خسارت",
          value: valuation?.noClaimYears ? formatNumber(Number(valuation.noClaimYears)) : "—",
        },
        {
          label: "تخفیف شخص ثالث",
          value: quote
            ? `${formatNumber(quote.previousStep.history.thirdPartyDiscount)} درصد`
            : "—",
        },
      ]}
    />
  );
}
