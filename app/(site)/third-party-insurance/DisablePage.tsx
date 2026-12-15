import type { Metadata } from "next";
import { ThirdPartyInsuranceHero } from "@/components/third-party-insurance/third-party-insurance-hero";
import { thirdPartyInsuranceHeroContent } from "@/config/third-party-insurance";
import { InsurancePartners } from "@/components/home/insurance-partners";
import {
  insuranceBenefitsContent,
  insurancePartnersContent,
  purchaseJourneyContent,
} from "@/config/home";
import { InsuranceBenefits } from "@/components/home/insurance-benefits";
import { PurchaseJourney } from "@/components/home/purchase-journey";
import { AssetImage } from "@/components/ui/asset-image";
import { assets } from "@/config/assets";
import { ThirdPartyGuide } from "@/components/third-party-insurance/third-party-guide";
import { thirdPartyGuideContent } from "@/config/third-party-guide";
import { FaqSection } from "@/components/ui/faq/faq-section";
import { thirdPartyFaqContent } from "@/config/third-party-faq";

export const metadata: Metadata = {
  title: "بیمه شخص ثالث | راهنمای پوشش و مقایسه",
  description: "با پوشش، تخفیف عدم خسارت و معیارهای مقایسه بیمه شخص ثالث آشنا شوید.",
};

export default function ThirdPartyInsurancePage() {
  return (
    <>
      <ThirdPartyInsuranceHero {...thirdPartyInsuranceHeroContent} />
      <InsurancePartners {...insurancePartnersContent} />
      <InsuranceBenefits {...insuranceBenefitsContent} />
      <PurchaseJourney
        {...purchaseJourneyContent}
        action={{
          ...purchaseJourneyContent.action,
          icon: <AssetImage src={assets.icons.runing} alt="" width={20} height={20} />,
        }}
      />
      <ThirdPartyGuide {...thirdPartyGuideContent} />
      <FaqSection {...thirdPartyFaqContent} />
    </>
  );
}
