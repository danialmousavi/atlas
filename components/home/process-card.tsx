import type { ReactNode } from "react";
import { PointerGlowFrame } from "@/components/ui/pointer-glow-frame";
import { ScrollMotion } from "@/components/ui/scroll-motion";
import { ProcessIllustration } from "./process-illustration";
import styles from "./how-it-works.module.css";

export interface ProcessStep {
  id: string;
  title: string;
  description: string;
}

export interface ProcessCardProps {
  items: readonly ProcessStep[];
  illustration?: ReactNode;
}

const stepNumber = new Intl.NumberFormat("fa-IR", { useGrouping: false });

export function ProcessCard({ items, illustration }: ProcessCardProps) {
  return (
    <PointerGlowFrame className={styles.cardFrame}>
      <ScrollMotion className={styles.card}>
        <ol className={styles.steps} role="list">
          {items.map((item, index) => (
            <li key={item.id}>
              <h3 className="font-heading text-lg leading-8 font-bold text-ink">
                <span aria-hidden="true">{stepNumber.format(index + 1)}. </span>
                {item.title}
              </h3>
              <p className="mt-1 text-sm leading-7 text-muted">{item.description}</p>
            </li>
          ))}
        </ol>
        {illustration ?? <ProcessIllustration />}
      </ScrollMotion>
    </PointerGlowFrame>
  );
}
