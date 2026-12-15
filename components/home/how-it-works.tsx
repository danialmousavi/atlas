import Image from "next/image";
import type { ReactNode } from "react";
import { Container } from "@/components/layout/container";
import { IconBox } from "@/components/ui/icon-box";
import { assets } from "@/config/assets";
import { ProcessCard, type ProcessStep } from "./process-card";
import styles from "./how-it-works.module.css";

export interface HowItWorksProps {
  id?: string;
  title: string;
  description: string;
  logo: { src: string; alt?: string };
  items: readonly ProcessStep[];
  icon?: ReactNode;
  illustration?: ReactNode;
}

export function HowItWorks({
  id = "how-it-works",
  title,
  description,
  logo,
  items,
  icon,
  illustration,
}: HowItWorksProps) {
  return (
    <Container as="section" id={id} aria-labelledby={`${id}-title`} className={styles.section}>
      <div className={styles.layout}>
        <div className={styles.intro}>
          <IconBox aria-hidden="true">
            {icon ?? <Image src={assets.icons.tajob} alt="" width={18} height={18} />}
          </IconBox>
          <h2
            id={`${id}-title`}
            className="mt-3 font-heading text-2xl leading-10 font-bold text-ink"
          >
            {title}
          </h2>
          <p className="mt-2 max-w-[360px] text-sm leading-7 text-muted">{description}</p>
          <Image
            src={logo.src}
            alt={logo.alt ?? ""}
            width={120}
            height={100}
            className="mt-3 h-[100px] w-[120px] object-contain"
          />
        </div>
        <ProcessCard items={items} illustration={illustration} />
      </div>
    </Container>
  );
}
