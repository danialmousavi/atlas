import Image from "next/image";
import type { CSSProperties } from "react";
import { cn } from "@/lib/cn";
import styles from "./logo-marquee.module.css";

export interface MarqueeLogo {
  id: string;
  name: string;
  src: string;
}

export interface LogoMarqueeProps {
  logos: readonly MarqueeLogo[];
  durationSeconds?: number;
  direction?: "left" | "right";
  spotlight?: boolean;
  className?: string;
}

function LogoTrack({
  logos,
  originalCount,
  direction,
}: {
  logos: readonly MarqueeLogo[];
  originalCount: number;
  direction: "left" | "right";
}) {
  return (
    <div className={cn(styles.track, direction === "right" && styles.reverse)}>
      {[0, 1].map((copy) => (
        <ul key={copy} className={styles.group} data-marquee-group>
          {logos.map((logo, index) => (
            <li
              key={`${logo.id}-${index}`}
              className={styles.item}
              data-marquee-repeated={index >= originalCount ? "true" : undefined}
            >
              <Image src={logo.src} alt="" width={90} height={90} className={styles.logo} />
            </li>
          ))}
        </ul>
      ))}
    </div>
  );
}

/** Two identical groups translate by one group width for a seamless CSS loop. */
export function LogoMarquee({
  logos,
  durationSeconds = 48,
  direction = "left",
  spotlight = true,
  className,
}: LogoMarqueeProps) {
  if (logos.length === 0) return null;

  // Keep a full viewport covered even when the caller supplies a short list.
  const repeatedLogos = Array.from(
    { length: Math.max(1, Math.ceil(12 / logos.length)) },
    () => logos,
  ).flat();
  const timing = { "--marquee-duration": `${Math.max(8, durationSeconds)}s` } as CSSProperties;

  return (
    <div className={className}>
      <ul className="sr-only" role="list">
        {logos.map((logo) => (
          <li key={logo.id}>{logo.name}</li>
        ))}
      </ul>
      <div className={styles.viewport} style={timing} aria-hidden="true">
        <LogoTrack logos={repeatedLogos} originalCount={logos.length} direction={direction} />
        {spotlight && (
          <div className={styles.spotlight}>
            <LogoTrack logos={repeatedLogos} originalCount={logos.length} direction={direction} />
          </div>
        )}
      </div>
    </div>
  );
}
