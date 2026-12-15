import { formatNumber } from "@/components/ui/price-list/price-list-format";
import type { PriceListFilter, PriceListOffer } from "@/components/ui/price-list/price-list-types";
import { insurancePartnerLogos } from "./insurance-partners";
import { travelAssets } from "./travel-assets";

const providers = ["کارآفرین", "سامان", "آسیا"] as const;
const assistanceCompanies = ["Swiss Assist", "Mideast"] as const;
const limits = [50, 30, 70, 100, 15, 25] as const;
const providerLogos = {
  کارآفرین: travelAssets.karafarin,
  سامان: insurancePartnerLogos.find(({ id }) => id === "saman")?.src,
  آسیا: insurancePartnerLogos.find(({ id }) => id === "asia")?.src,
};

export const demoTravelFilters = [
  {
    id: "limit",
    label: "سقف خسارت پرداختی",
    kind: "minimum",
    min: 15,
    max: 100,
    step: 5,
    unit: "هزار یورو",
  },
  {
    id: "provider",
    label: "شرکت‌های بیمه‌ای",
    kind: "choices",
    options: providers.map((label) => ({ id: label, label })),
  },
  {
    id: "assistance",
    label: "شرکت کمک‌رسان",
    kind: "choices",
    options: assistanceCompanies.map((label) => ({ id: label, label })),
  },
] satisfies PriceListFilter[];

/** Provide deterministic demo results so sorting, filtering and pagination can be exercised. */
export function getDemoTravelOffers(travelers: number): PriceListOffer[] {
  return Array.from({ length: 18 }, (_, index) => {
    const providerIndex = index % providers.length;
    const provider = providers[providerIndex] ?? providers[0];
    const limitIndex = (Math.floor(index / providers.length) + providerIndex) % limits.length;
    const limit = limits[limitIndex] ?? limits[0];
    const assistance =
      assistanceCompanies[index % assistanceCompanies.length] ?? assistanceCompanies[0];
    return {
      id: `travel-demo-${index + 1}`,
      provider,
      logo: providerLogos[provider],
      price: (265_000 + index * 16_000) * travelers,
      badges: ["صدور در لحظه", "پشتیبانی ۲۴ ساعته"],
      facts: [
        { label: "سقف خسارت پرداختی", value: `${formatNumber(limit * 1000)} یورو` },
        {
          label: "شرکت کمک‌رسان",
          value: assistance,
          valueLogo:
            assistance === "Swiss Assist"
              ? { src: travelAssets.swissAssist, width: 49, height: 16 }
              : undefined,
        },
      ],
      attributes: { limit, provider, assistance },
      sections: [
        {
          title: "پوشش خدمات",
          items: ["هزینه‌های درمانی اضطراری", "کمک‌رسانی در سفر", "پیگیری تأخیر یا مفقودی بار"],
        },
        {
          title: "اطلاعات",
          items: [`پیشنهاد آزمایشی ${provider}`, `پشتیبانی سفر با ${assistance}`],
        },
      ],
    };
  });
}
