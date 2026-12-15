import Link from "next/link";
import styles from "./footer.module.css";

export interface FooterLinkItem {
  id: string;
  label: string;
  href?: string;
}

export interface FooterLinkGroupData {
  id: string;
  title: string;
  links: readonly FooterLinkItem[];
}

export function FooterLinkGroup({
  group,
  headingId,
}: {
  group: FooterLinkGroupData;
  headingId: string;
}) {
  return (
    <div className={styles.linkGroup}>
      <h2 id={headingId} className="font-heading text-base leading-7 font-bold text-ink">
        {group.title}
      </h2>
      <ul className={styles.links} role="list" aria-labelledby={headingId}>
        {group.links.map((link) => (
          <li key={link.id}>
            {link.href ? (
              <Link href={link.href} className={styles.link}>
                {link.label}
              </Link>
            ) : (
              <span className={styles.link} aria-disabled="true">
                {link.label}
              </span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
