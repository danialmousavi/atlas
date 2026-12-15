import { useId, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { IconBox } from "@/components/ui/icon-box";
import { AssetImage } from "@/components/ui/asset-image";
import { formatNumber } from "./price-list-format";
import type { PriceListOffer } from "./price-list-types";
import styles from "./price-list.module.css";

/** Display an offer, its price and optional sections supplied by the product. */
export function PriceListOfferCard({
  offer,
  unit,
  onOrder,
}: {
  offer: PriceListOffer;
  unit: string;
  onOrder: (offer: PriceListOffer) => void;
}) {
  const id = useId();
  const [active, setActive] = useState<number | null>(null);

  return (
    <article className={styles.offer} aria-labelledby={`${id}-provider`}>
      <div className={styles.offerMain}>
        <div className={styles.offerDescription}>
          <div className={styles.offerHeading}>
            <h2 id={`${id}-provider`}>
              <IconBox size="lg" className={styles.providerLogo} aria-hidden="true">
                {offer.logo && <AssetImage src={offer.logo} alt="" width={40} height={40} />}
              </IconBox>
              {offer.provider}
            </h2>
            <div className={styles.badges}>
              {offer.badges.map((item) => {
                const badge = typeof item === "string" ? { label: item } : item;
                return (
                  <Badge
                    key={badge.label}
                    className={styles.badge}
                    icon={badge.icon && <AssetImage src={badge.icon} alt="" width={16} height={16} />}
                  >
                    {badge.label}
                  </Badge>
                );
              })}
            </div>
          </div>
          <dl className={styles.facts}>
            {offer.facts.map(({ label, value, valueLogo, icon }) => (
              <div key={label}>
                <dt>
                  {icon && <AssetImage src={icon} alt="" width={16} height={16} />}
                  {label}
                </dt>
                <dd>
                  <bdi>{value}</bdi>
                  {valueLogo && <AssetImage {...valueLogo} alt="" />}
                </dd>
              </div>
            ))}
          </dl>
        </div>
        <div className={styles.offerPrice}>
          <div>
            <span>مبلغ کل</span>
            <span>
              <strong>{formatNumber(offer.price)}</strong> {unit}
            </span>
          </div>
          {offer.orderHref ? (
            <Button className={styles.order} size="sm" href={offer.orderHref}>
              سفارش
            </Button>
          ) : (
            <Button className={styles.order} size="sm" onClick={() => onOrder(offer)}>
              سفارش
            </Button>
          )}
        </div>
      </div>
      {offer.sections.length > 0 && (
        <div className={styles.offerExtras}>
          <div className={styles.detailActions}>
            {offer.sections.map(({ title }, index) => (
              <button
                key={title}
                type="button"
                aria-controls={`${id}-section-${index}`}
                aria-expanded={active === index}
                onClick={() => setActive(active === index ? null : index)}
              >
                {title}
              </button>
            ))}
          </div>
          {offer.sections.map(({ title, items }, index) => (
            <ul
              key={title}
              className={styles.detailItems}
              id={`${id}-section-${index}`}
              hidden={active !== index}
            >
              {items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          ))}
        </div>
      )}
    </article>
  );
}
