import Link from "next/link";
import { AssetImage } from "@/components/ui/asset-image";
import { IconBox } from "@/components/ui/icon-box";
import styles from "./footer.module.css";

export interface FooterTrustBadgeProps {
  label: string;
  src?: string;
  href?: string;
  external?: boolean;
}

export function FooterTrustBadge({ label, src, href, external = false }: FooterTrustBadgeProps) {
  const image = (
    <IconBox size="lg" tone="neutral">
      <AssetImage
        src={src}
        alt={label}
        width={44}
        height={44}
        className="size-11 object-contain"
        fallback={
          <span className={styles.trustPlaceholder} role="img" aria-label={`محل درج ${label}`}>
            {label}
          </span>
        }
      />
    </IconBox>
  );

  if (href && src)
    return (
      <Link
        href={href}
        aria-label={label}
        target={external ? "_blank" : undefined}
        rel={external ? "noopener noreferrer" : undefined}
        className={styles.trustLink}
      >
        {image}
      </Link>
    );
  return <span className={styles.trustSlot}>{image}</span>;
}
