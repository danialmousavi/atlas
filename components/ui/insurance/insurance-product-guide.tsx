"use client";

import { useState } from "react";
import { AssetImage } from "@/components/ui/asset-image";
import { SegmentedTabs } from "@/components/ui/segmented-tabs";
import styles from "./insurance-product.module.css";

/** Display the insurance guide as tabs with one visible panel. */
export function InsuranceProductGuide({
  id: guideId,
  title,
  description,
  image,
  topics,
}: {
  id: string;
  title: string;
  description: string;
  image: { src: string; width: number; height: number };
  topics: readonly { id: string; label: string; paragraphs: readonly string[] }[];
}) {
  const [active, setActive] = useState(topics[0]?.id ?? "");

  return (
    <section className={styles.guide} aria-labelledby={`${guideId}-title`}>
      <header className={styles.guideHeading}>
        <div>
          <h2 id={`${guideId}-title`} className={styles.sectionTitle}>
            {title}
          </h2>
          <p>{description}</p>
        </div>
        <AssetImage {...image} alt="" className={styles.guideImage} />
        <SegmentedTabs
          id={guideId}
          label={title}
          items={topics}
          value={active}
          onValueChange={setActive}
          className={styles.tabs}
        />
      </header>
      {topics.map(({ id, paragraphs }) => (
        <div
          key={id}
          id={`${guideId}-panel-${id}`}
          role="tabpanel"
          aria-labelledby={`${guideId}-tab-${id}`}
          tabIndex={0}
          hidden={active !== id}
          className={styles.guidePanel}
        >
          {paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      ))}
    </section>
  );
}
