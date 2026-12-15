import type { Metadata } from "next";
import { TravelQuoteCard } from "@/components/travel-insurance/travel-quote-card";
import { InsuranceProductPage } from "@/components/ui/insurance/insurance-product-page";
import { travelAssets } from "@/config/travel-assets";
import {
  travelAssistance,
  travelCoverage,
  travelFaq,
  travelTopics,
} from "@/config/travel-insurance";
import { readTravelQuote, type TravelSearchParams } from "@/lib/travel-quote-query";

export const metadata: Metadata = {
  title: "بیمه مسافرتی",
  description: "انتخاب مقصد، تعداد مسافران و مدت سفر و آشنایی با پوشش‌های بیمه مسافرتی.",
};

/** Render the travel landing page with any trip details restored from the results. */
export default async function TravelInsurancePage({
  searchParams,
}: {
  searchParams: Promise<TravelSearchParams>;
}) {
  const quote = readTravelQuote(await searchParams);
  return (
    <InsuranceProductPage
      quoteTitleId="travel-quote-title"
      quote={<TravelQuoteCard key={JSON.stringify(quote)} initialQuote={quote} />}
      coverage={{
        id: "travel-coverage-title",
        title: "بیمه مسافرتی چه مواردی را پوشش می‌دهد؟",
        description: "بیمه مسافرتی در برابر برخی اتفاقات پیش‌بینی‌نشدهٔ سفر از شما حمایت می‌کند.",
        items: travelCoverage.map((item) => ({ ...item, icon: travelAssets[item.id] })),
      }}
      guide={{
        id: "travel-guide",
        title: "آشنایی با بیمه مسافرتی",
        description:
          "با شرایط بیمه مسافرتی، عوامل مؤثر بر قیمت و پوشش‌های آن آشنا شوید تا بتوانید متناسب با شرایط سفر خود، بیمه مناسبی انتخاب کنید.",
        image: { src: travelAssets.airplaneOnRunway, width: 454, height: 151 },
        topics: travelTopics,
      }}
      journey={travelAssistance}
      faq={{
        id: "travel-faq",
        title: "سؤالات متداول",
        description:
          "پاسخ پرسش‌های رایج درباره خرید، اعتبار و استفاده از بیمه مسافرتی را اینجا بخوانید.",
        items: travelFaq,
      }}
    />
  );
}
