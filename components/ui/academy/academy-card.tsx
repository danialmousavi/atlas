import Image from "next/image";
import Link from "next/link";
import { AcademyIllustration, type AcademyIllustrationVariant } from "./academy-illustration";
import styles from "./academy-card.module.css";

export interface AcademyCardProps {
  title: string;
  description: string;
  imageSrc?: string;
  illustration?: AcademyIllustrationVariant;
  videoSrc?: string;
  href?: string;
  onPlay?: () => void;
}

function PlayIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M7 4.5v15L20 12 7 4.5Z" />
    </svg>
  );
}

export function AcademyCard({
  title,
  description,
  imageSrc,
  illustration,
  videoSrc,
  href,
  onPlay,
}: AcademyCardProps) {
  return (
    <article className={styles.phone}>
      <span className={styles.camera} aria-hidden="true" />
      <div className={styles.screen}>
        <div className={styles.placeholders} aria-hidden="true">
          <span />
          <span />
        </div>
        <div className={styles.media}>
          {imageSrc ? (
            <Image src={imageSrc} alt="" width={320} height={220} className={styles.image} />
          ) : (
            <AcademyIllustration variant={illustration} />
          )}
          {videoSrc && onPlay ? (
            <button
              type="button"
              className={styles.play}
              aria-label={`پخش ویدیو: ${title}`}
              onClick={onPlay}
            >
              <PlayIcon />
            </button>
          ) : (
            <span className={styles.play} aria-hidden="true">
              <PlayIcon />
            </span>
          )}
        </div>
        <h3 className={styles.title}>{href ? <Link href={href}>{title}</Link> : title}</h3>
        <p className={styles.description}>{description}</p>
      </div>
    </article>
  );
}
