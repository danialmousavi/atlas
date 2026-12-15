import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/cn";
import styles from "./insurance-card.module.css";

export interface InsuranceCardProps {
  label: string;
  image: string;
  imageWidth?: number;
  imageHeight?: number;
  href?: string;
  className?: string;
}

export function InsuranceCard({
  label,
  image,
  imageWidth = 116,
  imageHeight = 88,
  href,
  className,
}: InsuranceCardProps) {
  const classes = cn(
    styles.card,
    "flex aspect-square w-full min-w-0 flex-col items-center justify-center gap-2 rounded-[24px] border border-line bg-surface p-3",
    className,
  );
  const content = (
    <>
      <span className={styles.media} aria-hidden="true">
        <Image
          src={image}
          alt=""
          width={imageWidth}
          height={imageHeight}
          className={styles.image}
        />
      </span>
      <span className="text-center text-[13px] leading-6 font-normal text-ink sm:text-sm">
        {label}
      </span>
    </>
  );

  if (href) {
    return (
      <Link
        href={href}
        className={cn(
          classes,
          "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent",
        )}
      >
        {content}
      </Link>
    );
  }
  return <article className={classes}>{content}</article>;
}
