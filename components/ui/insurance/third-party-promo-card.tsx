import { ScrollMotion } from "@/components/ui/scroll-motion";
import { WalletIllustration } from "./wallet-illustration";
import styles from "./third-party-quote.module.css";

export interface ThirdPartyPromoCardProps {
  title: string;
  description: string;
  features: readonly string[];
  walletSrc: string;
  headingId?: string;
}

function SpiralDecoration() {
  return (
    <svg
      className={styles.spiral}
      viewBox="0 0 320 160"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M-12 108C28 141 73 108 65 89C55 64 34 101 76 113C122 127 153 37 135 14C116-11 90 15 111 62C134 115 188 129 214 91C250 38 192 36 209 65C226 93 274 47 257 4"
        stroke="var(--accent)"
        strokeOpacity=".13"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function ThirdPartyPromoCard({
  title,
  description,
  features,
  walletSrc,
  headingId,
}: ThirdPartyPromoCardProps) {
  return (
    <ScrollMotion as="article" start={0.72} end={0.22} className={styles.promo}>
      <SpiralDecoration />
      <div className={styles.promoContent}>
        <h2 id={headingId} className="font-heading text-2xl leading-10 font-bold text-ink">
          {title}
        </h2>
        <p className="mt-2 text-sm leading-7 text-muted">{description}</p>
        <ul className={styles.features} role="list">
          {features.map((feature) => (
            <li key={feature}>
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="var(--accent)"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="m5 12 4 4L19 6" />
              </svg>
              <span>{feature}</span>
            </li>
          ))}
        </ul>
      </div>
      <WalletIllustration src={walletSrc} />
    </ScrollMotion>
  );
}
