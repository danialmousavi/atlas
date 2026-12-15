import type { CSSProperties, ReactNode } from "react";
import Image from "next/image";
import { Container } from "@/components/layout/container";
import { IconBox } from "@/components/ui/icon-box";
import { assets } from "@/config/assets";
import { Button } from "@/components/ui/button";
import { JourneyStep } from "@/components/ui/journey-step";
import {
  PurchaseJourneyPath,
  purchaseJourneyAnchors,
  purchaseJourneyViewBox,
} from "./purchase-journey-path";
import { PurchaseJourneyTimeline } from "./purchase-journey-timeline";
import styles from "./purchase-journey.module.css";

export interface PurchaseJourneyItem {
  id: string;
  title: string;
  description: string;
}

export interface PurchaseJourneyProps {
  id?: string;
  title: string;
  description: string;
  steps: readonly [
    PurchaseJourneyItem,
    PurchaseJourneyItem,
    PurchaseJourneyItem,
    PurchaseJourneyItem,
  ];
  action?: { label: string; href: string; icon?: ReactNode };
  icon?: ReactNode;
  className?: string;
}

export function PurchaseJourney({
  id = "purchase-journey",
  title,
  description,
  steps,
  action,
  icon,
  className,
}: PurchaseJourneyProps) {
  return (
    <Container
      as="section"
      id={id}
      aria-labelledby={`${id}-title`}
      className={`${styles.section} ${className ?? ""}`}
    >
      <header className="relative text-center">
        {icon !== false && (
          <IconBox aria-hidden="true">
            {icon ?? <Image src={assets.icons.road} alt="" width={17} height={18} />}
          </IconBox>
        )}
        <h2 id={`${id}-title`} className="mt-3 font-heading text-2xl leading-10 font-bold text-ink">
          {title}
        </h2>
        <p className="mt-2 text-sm leading-7 text-muted">{description}</p>
      </header>
      <div className={styles.body}>
        <PurchaseJourneyTimeline className={styles.timeline}>
          <PurchaseJourneyPath className={styles.path} />
          <ol role="list" className={styles.steps}>
            {steps.map((step, index) => {
              const anchor = purchaseJourneyAnchors[index];
              if (!anchor) return null;
              const position = {
                "--step-x": `${(anchor.x / purchaseJourneyViewBox.width) * 100}%`,
                "--step-y": `${(anchor.y / purchaseJourneyViewBox.height) * 100}%`,
              } as CSSProperties;

              return (
                <li data-journey-step key={step.id} className={styles.step} style={position}>
                  <JourneyStep
                    number={index + 1}
                    title={step.title}
                    description={step.description}
                  />
                </li>
              );
            })}
          </ol>
        </PurchaseJourneyTimeline>
        {action && (
          <div className={styles.action}>
            <Button href={action.href} startIcon={action.icon}>
              {action.label}
            </Button>
          </div>
        )}
      </div>
    </Container>
  );
}
