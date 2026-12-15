import { IconBox } from "@/components/ui/icon-box";
import { AssetImage } from "@/components/ui/asset-image";
import styles from "./insurance-product.module.css";

export interface InsuranceCoverageProps {
  id: string;
  title: string;
  description: string;
  items: readonly { id: string; title: string; description: string; icon?: string }[];
}

/** Present a product's coverages or benefits as a responsive card grid. */
export function InsuranceCoverage({ id, title, description, items }: InsuranceCoverageProps) {
  return (
    <section aria-labelledby={id}>
      <header className={styles.sectionHeading}>
        <h2 id={id} className={styles.sectionTitle}>
          {title}
        </h2>
        <p>{description}</p>
      </header>
      <div className={styles.coverage}>
        {items.map(({ id, title, description, icon }) => (
          <article key={id} className={styles.coverageCard}>
            <IconBox className={styles.coverageIcon} aria-hidden="true">
              {icon && <AssetImage src={icon} alt="" width={20} height={20} />}
            </IconBox>
            <h3>{title}</h3>
            <p>{description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
