import Image from "next/image";
import { assets } from "@/config/assets";
import styles from "./third-party-quote.module.css";

export function WalletIllustration({ src }: { src: string }) {
  if (src !== assets.walletInstallments) {
    return <Image src={src} alt="" width={486} height={319} className={styles.wallet} />;
  }

  return (
    <div className={styles.wallet} aria-hidden="true">
      <Image
        src="/icons/wallet-back.svg"
        alt=""
        width={486}
        height={319}
        className={styles.walletLayer}
      />
      <div className={styles.walletCardsClip}>
        <Image
          src="/icons/wallet-card-back.svg"
          alt=""
          width={486}
          height={319}
          className={`${styles.walletLayer} ${styles.walletCardBack}`}
        />
        <Image
          src="/icons/wallet-card-middle.svg"
          alt=""
          width={486}
          height={319}
          className={`${styles.walletLayer} ${styles.walletCardMiddle}`}
        />
        <Image
          src="/icons/wallet-card-front.svg"
          alt=""
          width={486}
          height={319}
          className={`${styles.walletLayer} ${styles.walletCardFront}`}
        />
      </div>
      <Image
        src="/icons/wallet-front.svg"
        alt=""
        width={486}
        height={319}
        className={styles.walletLayer}
      />
    </div>
  );
}
