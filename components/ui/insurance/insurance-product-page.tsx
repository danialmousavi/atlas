import type { ComponentProps, ReactNode } from "react";
import { PurchaseJourney } from "@/components/home/purchase-journey";
import { Container } from "@/components/layout/container";
import { FaqSection } from "@/components/ui/faq/faq-section";
import { InsuranceCoverage, type InsuranceCoverageProps } from "./insurance-coverage";
import { InsuranceHeroBackground } from "./insurance-hero-background";
import { InsuranceProductGuide } from "./insurance-product-guide";
import styles from "./insurance-product.module.css";

/** Share the landing layout while each product supplies its own quote flow and content. */
export function InsuranceProductPage({
  quote,
  quoteTitleId,
  coverage,
  guide,
  journey,
  faq,
}: {
  quote: ReactNode;
  quoteTitleId: string;
  coverage: InsuranceCoverageProps;
  guide: ComponentProps<typeof InsuranceProductGuide>;
  journey: ComponentProps<typeof PurchaseJourney>;
  faq: ComponentProps<typeof FaqSection>;
}) {
  return (
    <div className={styles.page} dir="rtl">
      <section className={styles.hero} aria-labelledby={quoteTitleId}>
        <InsuranceHeroBackground />
        <Container className={styles.container}>{quote}</Container>
      </section>
      <Container className={styles.container}>
        <InsuranceCoverage {...coverage} />
        <InsuranceProductGuide {...guide} />
      </Container>
      <PurchaseJourney {...journey} icon={journey.icon ?? false} className={styles.assistance} />
      <FaqSection {...faq} icon={faq.icon ?? false} className={styles.faq} />
    </div>
  );
}
