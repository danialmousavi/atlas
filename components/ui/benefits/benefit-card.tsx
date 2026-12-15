import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { ScrollMotion } from "@/components/ui/scroll-motion";
import { cn } from "@/lib/cn";
import styles from "./benefit-card.module.css";

export interface BenefitCardProps {
  title: string;
  description: string;
  image: { src: string; width: number; height: number; foregroundSrc?: string };
  size?: "compact" | "tall";
  badge?: { label: string; placement: "connected" | "beside-image" };
  className?: string;
  animation?: "letter" | "installments" | "online" | "renewal";
}

export function BenefitCard({
  title,
  description,
  image,
  size = "compact",
  badge,
  className,
  animation,
}: BenefitCardProps) {
  const callout = badge && (
    <div
      className={cn(
        styles.callout,
        badge.placement === "connected" ? styles.connected : styles.beside,
      )}
    >
      {badge.placement === "connected" && <span className={styles.connector} aria-hidden="true" />}
      <Badge variant="soft" className={styles.badge}>
        {badge.label}
      </Badge>
    </div>
  );

  return (
    <ScrollMotion
      as="article"
      variant={animation}
      start={0.72}
      end={0.22}
      className={cn(styles.card, styles[size], className)}
    >
      <div className={styles.content}>
        <h3 className="font-heading text-xl leading-9 font-bold text-ink">{title}</h3>
        <p className="mt-1 text-sm leading-7 text-muted">{description}</p>
      </div>
      <div className={cn(styles.media, badge?.placement === "connected" && styles.connectedMedia)}>
        {animation === "letter" ? (
          <div className={styles.envelope} aria-hidden="true">
            <Image
              src="/icons/fast-insurance-back.svg"
              alt=""
              width={232}
              height={226}
              className={styles.envelopeBack}
            />
            <div className={styles.letterClip}>
              <Image
                src="/icons/fast-insurance-letter.svg"
                alt=""
                width={232}
                height={226}
                className={styles.letter}
              />
            </div>
            <Image
              src="/icons/fast-insurance-front.svg"
              alt=""
              width={232}
              height={226}
              className={styles.envelopeFront}
            />
          </div>
        ) : (
          <Image
            src={image.src}
            alt=""
            width={image.width}
            height={image.height}
            className={styles.image}
          />
        )}
        {image.foregroundSrc && (
          <Image
            src={image.foregroundSrc}
            alt=""
            width={image.width}
            height={image.height}
            className={cn(styles.image, styles.foreground)}
          />
        )}
        {badge?.placement === "beside-image" && callout}
      </div>
      {badge?.placement === "connected" && callout}
    </ScrollMotion>
  );
}
