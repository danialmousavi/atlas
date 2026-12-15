import { Hero } from "@/components/home/hero";
import { HeroTitleDecoration } from "@/components/home/hero-title-decoration";
import { HowItWorks } from "@/components/home/how-it-works";
import { InsuranceBenefits } from "@/components/home/insurance-benefits";
import { PurchaseJourney } from "@/components/home/purchase-journey";
import { InsurancePartners } from "@/components/home/insurance-partners";
import { InsuranceServices } from "@/components/home/insurance-services";
import { ThirdPartyPromoCard } from "@/components/ui/insurance/third-party-promo-card";
import { PlateQuoteCard } from "@/components/ui/insurance/plate-quote-card";
import { Container } from "@/components/layout/container";
import { AcademySection } from "@/components/home/academy-section";
import { ProcessIllustration } from "@/components/home/process-illustration";
import { AssetImage } from "@/components/ui/asset-image";
import { assets } from "@/config/assets";
import { thirdPartyPlateForm } from "@/config/third-party-insurance";
import {
  heroContent,
  howItWorksContent,
  insuranceBenefitsContent,
  purchaseJourneyContent,
  insurancePartnersContent,
  insuranceServices,
  thirdPartyPromoContent,
  academyContent,
} from "@/config/home";

export default function HomePage() {
  return (
    <>
      <Hero
        {...heroContent}
        dotsSrc={assets.icons.dots}
        primaryAction={{
          ...heroContent.primaryAction,
          icon: (
            <AssetImage
              src={assets.icons.rocket}
              alt=""
              width={17}
              height={17}
              fallback={<span className="text-lg leading-none">↗</span>}
            />
          ),
        }}
        titleDecoration={
          <HeroTitleDecoration cameraSrc={assets.icons.camera} scaleSrc={assets.icons.scale} />
        }
      />
      <InsuranceServices title="بیمه موردنظرت رو انتخاب کن" items={insuranceServices} />

      <HowItWorks
        {...howItWorksContent}
        illustration={<ProcessIllustration scaleSrc={assets.icons.scale} />}
      />
      <InsuranceBenefits {...insuranceBenefitsContent} />
      <PurchaseJourney
        {...purchaseJourneyContent}
        action={{
          ...purchaseJourneyContent.action,
          icon: <AssetImage src={assets.icons.runing} alt="" width={20} height={20} />,
        }}
      />
      <InsurancePartners {...insurancePartnersContent} />
      <Container as="section" aria-labelledby="home-third-party-promo" className="pb-10 sm:pb-16">
        <div className="mx-auto grid  grid-cols-1 gap-4 lg:grid-cols-[minmax(0,2.25fr)_minmax(310px,1fr)]">
          <ThirdPartyPromoCard {...thirdPartyPromoContent} headingId="home-third-party-promo" />
          <PlateQuoteCard {...thirdPartyPlateForm} />
        </div>
      </Container>
      <AcademySection {...academyContent} />
    </>
  );
}
