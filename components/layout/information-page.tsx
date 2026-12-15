import type { ReactNode } from "react";
import { InsuranceHeroBackground } from "@/components/ui/insurance/insurance-hero-background";
import styles from "./information-page.module.css";

/** Share the background, content width and responsive spacing across information pages. */
export function InformationPage({ children }: { children: ReactNode }) {
  return (
    <div className={styles.page} dir="rtl">
      <InsuranceHeroBackground />
      <div className={styles.content}>{children}</div>
    </div>
  );
}
