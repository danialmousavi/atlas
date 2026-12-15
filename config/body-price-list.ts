import { formatNumber } from "@/components/ui/price-list/price-list-format";
import type { PriceListFilter, PriceListOffer } from "@/components/ui/price-list/price-list-types";
import { insurancePartnerLogos } from "./insurance-partners";

const providers = [
  { id: "karafarin", label: "کارآفرین", branches: 65, rating: 5 },
  { id: "asia", label: "آسیا", branches: 55, rating: 4 },
  { id: "saman", label: "سامان", branches: 38, rating: 4 },
] as const;

const addOns = [
  { id: "war", label: "خسارت ناشی از جنگ" },
  { id: "parts-theft", label: "سرقت قطعات" },
  { id: "natural-events", label: "حوادث طبیعی" },
] as const;

export const demoBodyFilters = [
  {
    id: "coverages",
    label: "پوشش‌های تکمیلی",
    kind: "choices",
    match: "all",
    selectedColor: "#00B2A9",
    options: addOns,
  },
  { id: "provider", label: "شرکت‌های بیمه‌ای", kind: "choices", options: providers },
] satisfies PriceListFilter[];

/** Generate consistent demo quotes using the confirmed vehicle and accessory values. */
export function getDemoBodyOffers(marketPrice: number, accessoriesPrice: number): PriceListOffer[] {
  return Array.from({ length: 18 }, (_, index) => {
    const provider = providers[index % providers.length] ?? providers[0];
    const coverages = addOns.filter((_, position) => (Math.floor(index / 3) + position) % 3 !== 2);
    const amount = (marketPrice + accessoriesPrice) * (0.00053 + index * 0.000025);
    return {
      id: `body-demo-${index + 1}`,
      orderHref: `/body-insurance/checkout?offer=body-demo-${index + 1}`,
      provider: provider.label,
      logo: insurancePartnerLogos.find(({ id }) => id === provider.id)?.src,
      price: Math.max(1_000, Math.round(amount / 1_000) * 1_000),
      badges: [
        { label: "صدور در لحظه", icon: "/icons/body-icons/Insurance%20-%20Flash.svg" },
        { label: "پشتیبانی ۲۴ ساعته", icon: "/icons/body-icons/elements%20(10).svg" },
      ],
      facts: [
        {
          label: "تعهد در پرداخت",
          value: `${formatNumber(provider.rating)} از ۵`,
          icon: "/icons/body-icons/elements%20(8).svg",
        },
        {
          label: "تعداد شعب",
          value: formatNumber(provider.branches),
          icon: "/icons/body-icons/elements%20(7).svg",
        },
      ],
      attributes: { provider: provider.id, coverages: coverages.map(({ id }) => id) },
      sections: [],
    };
  });
}
