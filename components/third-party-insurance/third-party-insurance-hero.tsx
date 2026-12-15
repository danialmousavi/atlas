import { Container } from "@/components/layout/container";
import { Badge } from "@/components/ui/badge";
import { InsuranceHeroBackground } from "@/components/ui/insurance/insurance-hero-background";
import {
  PlateQuoteCard,
  type PlateQuoteCardProps,
} from "@/components/ui/insurance/plate-quote-card";
import styles from "./third-party-insurance-hero.module.css";

export interface ThirdPartyInsuranceHeroProps {
  eyebrow: string;
  badgeLabel: string;
  lead: string;
  title: string;
  description: string;
  features: readonly string[];
  form: PlateQuoteCardProps;
}

function CheckIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m5 12 4 4L19 6" />
    </svg>
  );
}

export function ThirdPartyInsuranceHero({
  eyebrow,
  badgeLabel,
  lead,
  title,
  description,
  features,
  form,
}: ThirdPartyInsuranceHeroProps) {
  return (
    <Container
      as="section"
      gutters={false}
      className={styles.hero}
      aria-labelledby="third-party-hero-title"
    >
      <InsuranceHeroBackground />
      <Container className={styles.inner}>
        <div className={styles.content}>
          <Badge label={badgeLabel}>{eyebrow}</Badge>
          <p className={styles.lead}>{lead}</p>
          <h1 id="third-party-hero-title">{title}</h1>
          <p className={styles.description}>{description}</p>
          <ul className={styles.features}>
            {features.map((feature) => (
              <li key={feature}>
                <CheckIcon />
                {feature}
              </li>
            ))}
          </ul>
        </div>
        <div className={styles.formColumn}>
          <PlateQuoteCard {...form} className={styles.quoteCard} />
        </div>
      </Container>
    </Container>
  );
}
