import styles from "./insurance-hero-background.module.css";

/** Render the shared green glow behind the header and insurance hero. */
export function InsuranceHeroBackground() {
  return <div className={styles.background} aria-hidden="true" />;
}
