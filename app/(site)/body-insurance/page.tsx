import type { Metadata } from "next";
import { toJalaali } from "jalaali-js";
import { BodyQuoteFlow } from "@/components/body-insurance/body-quote-flow";
import { InsuranceProductPage } from "@/components/ui/insurance/insurance-product-page";
import { bodyCoverage, bodyFaq, bodyGuide, bodyJourney } from "@/config/body-insurance";

export const metadata: Metadata = {
  title: "بیمه بدنه خودرو",
  description: "ثبت مشخصات خودرو و بررسی آزمایشی سوابق بیمه برای بیمه بدنه.",
};

/** Render the body insurance landing page and its local quote demo. */
export default function BodyInsurancePage() {
  return (
    <InsuranceProductPage
      quoteTitleId="body-quote-title"
      quote={<BodyQuoteFlow latestYear={toJalaali(new Date()).jy} />}
      coverage={bodyCoverage}
      guide={bodyGuide}
      journey={bodyJourney}
      faq={{
        id: "body-faq",
        title: "سؤالات متداول",
        description: "پاسخ پرسش‌های رایج بیمه بدنه را اینجا بخوانید.",
        items: bodyFaq,
      }}
    />
  );
}
