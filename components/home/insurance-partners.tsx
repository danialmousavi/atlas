import type { ReactNode } from "react";
import Image from "next/image";
import { assets } from "@/config/assets";
import { Container } from "@/components/layout/container";
import { IconBox } from "@/components/ui/icon-box";
import { LogoMarquee, type LogoMarqueeProps } from "@/components/ui/logo-marquee";
import styles from "./insurance-partners.module.css";

export interface InsurancePartnersProps extends Pick<
  LogoMarqueeProps,
  "logos" | "durationSeconds" | "direction" | "spotlight"
> {
  id?: string;
  title: string;
  description: string;
  icon?: ReactNode;
}

export function InsurancePartners({
  id = "insurance-partners",
  title,
  description,
  icon,
  logos,
  durationSeconds,
  direction,
  spotlight,
}: InsurancePartnersProps) {
  return (
    <Container as="section" id={id} aria-labelledby={`${id}-title`} className={styles.section}>
      <IconBox aria-hidden="true">
        {icon ?? <Image src={assets.icons.agreement} alt="" width={22} height={22} />}
      </IconBox>
      <h2 id={`${id}-title`} className="mt-3 font-heading text-2xl leading-10 font-bold text-ink">
        {title}
      </h2>
      <p className="mt-1 text-sm leading-7 text-muted">{description}</p>
      <LogoMarquee
        className="mt-6"
        logos={logos}
        durationSeconds={durationSeconds}
        direction={direction}
        spotlight={spotlight}
      />
    </Container>
  );
}
