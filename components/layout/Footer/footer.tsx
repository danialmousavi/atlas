import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/layout/container";
import { FooterLinkGroup, type FooterLinkGroupData } from "./footer-link-group";
import { FooterTrustBadge, type FooterTrustBadgeProps } from "./footer-trust-badge";
import styles from "./footer.module.css";

export interface FooterProps {
  id?: string;
  logo: { src: string; alt: string; href?: string };
  description: string;
  groups: readonly FooterLinkGroupData[];
  trustBadges?: readonly (FooterTrustBadgeProps & { id: string })[];
  copyright: string;
}

export function Footer({
  id = "site-footer",
  logo,
  description,
  groups,
  trustBadges = [],
  copyright,
}: FooterProps) {
  return (
    <Container as="footer" gutters={false} id={id} className={styles.footer}>
      <Container>
        <div className={styles.body}>
          <div className={styles.layout}>
            <div className={styles.brand}>
              <Link href={logo.href ?? "/"} className={styles.brandLink}>
                <Image
                  src={logo.src}
                  alt={logo.alt}
                  width={104}
                  height={88}
                  className={styles.logo}
                />
              </Link>
              <p className={styles.description}>{description}</p>
            </div>
            <nav className={styles.groups} aria-label="لینک‌های پایین صفحه">
              {groups.map((group) => (
                <FooterLinkGroup
                  key={group.id}
                  group={group}
                  headingId={`${id}-${group.id}-title`}
                />
              ))}
            </nav>
            {trustBadges.length > 0 && (
              <div className={styles.trustBadges} role="group" aria-label="نشان‌ها و مجوزها">
                {trustBadges.map(({ id: badgeId, ...badge }) => (
                  <FooterTrustBadge key={badgeId} {...badge} />
                ))}
              </div>
            )}
          </div>
        </div>
      </Container>
      <div className={styles.copyright}>
        <Container>
          <p>{copyright}</p>
        </Container>
      </div>
    </Container>
  );
}
