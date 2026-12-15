import type { ReactNode } from "react";
import { Badge, type BadgeProps } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { HeroBackground } from "./hero-background";
import { Container } from "@/components/layout/container";
import { AssetImage } from "@/components/ui/asset-image";
import styles from "./hero.module.css";

export interface HeroProps {
  eyebrow: ReactNode;
  badgeLabel?: ReactNode;
  badgeTone?: BadgeProps["tone"];
  title: ReactNode;
  subtitle: ReactNode;
  subtitleSuffix?: ReactNode;
  titleDecoration?: ReactNode;
  dotsSrc?: string;
  primaryAction: { label: string; href: string; icon?: ReactNode };
  secondaryAction?: { label: string; href: string; icon?: ReactNode };
}

export function Hero({
  eyebrow,
  badgeLabel,
  badgeTone,
  title,
  subtitle,
  subtitleSuffix,
  titleDecoration,
  dotsSrc,
  primaryAction,
  secondaryAction,
}: HeroProps) {
  return (
    <Container as="section" gutters={false} className={styles.hero} aria-labelledby="hero-title">
      <HeroBackground />
      <Container className="relative flex min-w-0 flex-col items-center text-center">
        <Badge
          className={`relative z-10 ${styles.badgeMotion}`}
          label={badgeLabel}
          tone={badgeTone}
        >
          {eyebrow}
        </Badge>
        <div className={`mt-2 w-full min-w-0 ${styles.copyMotion}`}>
          <div className={styles.heading}>
            <span className={styles.dots} aria-hidden="true">
              <AssetImage
                src={dotsSrc}
                alt=""
                width={160}
                height={168}
                className="h-full w-full object-contain"
                loading="eager"
                fetchPriority="high"
              />
            </span>
            <h1 id="hero-title" className={styles.title}>
              {title}
            </h1>
          </div>
          <p className={styles.subtitle}>
            <span className={styles.subtitleLead}>{subtitle}</span>
            {titleDecoration && (
              <span aria-hidden="true" className={styles.titleDecoration}>
                {titleDecoration}
              </span>
            )}
            {subtitleSuffix && <span className={styles.subtitleSuffix}>{subtitleSuffix}</span>}
          </p>
        </div>
        <div
          className={`mt-5 flex w-full flex-wrap items-center justify-center gap-2 lg:mt-7 lg:gap-3 ${styles.actions}`}
        >
          <Button
            className={`max-[359px]:w-full ${styles.primaryAction}`}
            href={primaryAction.href}
            startIcon={primaryAction.icon}
          >
            {primaryAction.label}
          </Button>
          {secondaryAction && (
            <Button
              className="max-[359px]:w-full"
              href={secondaryAction.href}
              variant="secondary"
              startIcon={secondaryAction.icon}
            >
              {secondaryAction.label}
            </Button>
          )}
        </div>
      </Container>
    </Container>
  );
}
