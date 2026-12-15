import { AssetImage } from "@/components/ui/asset-image";
import { Container } from "@/components/layout/container";
import { InsuranceMegaMenu } from "./insurance-mega-menu";
import Link from "next/link";
import type { ReactNode } from "react";

export interface HeaderNavItem {
  id: string;
  label: string;
  href: string;
}

export interface HeaderProps {
  logo: {
    src: string;
    alt: string;
    width?: number;
    height?: number;
  };
  items: readonly HeaderNavItem[];
  activeHref?: string;
  action?: ReactNode;
  homeHref?: string;
  className?: string;
  transparent?: boolean;
}

interface NavigationItemsProps {
  items: readonly HeaderNavItem[];
  activeHref?: string;
  mobile?: boolean;
}

function NavigationItems({ items, activeHref, mobile = false }: NavigationItemsProps) {
  return (
    <ul className={mobile ? "flex flex-col gap-2" : "flex items-center gap-4"}>
      {items.map((item, index) => {
        const isActive = activeHref === item.href;

        if (!mobile && item.id === "insurance") {
          return <InsuranceMegaMenu key={item.id} label={item.label} showDivider={index > 0} />;
        }

        return (
          <li key={item.id} className="flex items-center gap-4">
            {!mobile && index > 0 && (
              <span aria-hidden="true" className="select-none text-divider">
                /
              </span>
            )}

            <Link
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              className={[
                "relative rounded-sm py-3 text-sm whitespace-nowrap",
                "transition-colors hover:text-ink",
                "focus-visible:outline-none",
                "focus-visible:ring-2 focus-visible:ring-accent",
                isActive ? "font-medium text-ink" : "text-muted",
              ].join(" ")}
            >
              {item.label}

              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute bottom-1 right-0 h-px w-3 bg-current"
                />
              )}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export function Header({
  logo,
  items,
  activeHref,
  action,
  homeHref = "/",
  className = "",
  transparent = false,
}: HeaderProps) {
  return (
    <Container
      as="header"
      gutters={false}
      dir="rtl"
      className={[
        "relative z-30",
        transparent ? "bg-transparent" : "border-b border-line-subtle bg-surface/90",
        className,
      ].join(" ")}
    >
      <Container
        className={[
          "relative flex h-(--header-height) min-w-0",
          "items-center justify-between gap-4",
        ].join(" ")}
      >
        {/* لوگو */}
        <Link
          href={homeHref}
          className={[
            "shrink-0 rounded-lg",
            "focus-visible:outline-none",
            "focus-visible:ring-2 focus-visible:ring-accent",
          ].join(" ")}
        >
          <AssetImage
            src={logo.src}
            alt={logo.alt}
            width={logo.width ?? 64}
            height={logo.height ?? 60}
            className="h-11 w-auto object-contain lg:h-[60px]"
            fallback={
              <span
                aria-label={logo.alt}
                className="flex h-11 w-12 flex-col items-center justify-center text-muted"
              >
                <span aria-hidden="true" className="font-serif text-[36px] leading-7 italic">
                  ins
                </span>
                <span aria-hidden="true" className="mt-1 text-[6px] tracking-widest">
                  insurance
                </span>
              </span>
            }
          />
        </Link>

        {/* منوی دسکتاپ */}
        <nav aria-label="منوی اصلی" className="hidden lg:block">
          <NavigationItems items={items} activeHref={activeHref} />
        </nav>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          {/* محل قرارگیری Button مشترک */}
          {action}

          {/* منوی موبایل بدون نیاز به JavaScript */}
          <details className="group lg:hidden">
            <summary
              aria-label="منوی موبایل"
              className={[
                "flex size-10 cursor-pointer list-none",
                "flex-col items-center justify-center gap-1",
                "rounded-xl border border-line bg-surface",
                "focus-visible:outline-none",
                "focus-visible:ring-2 focus-visible:ring-accent",
                "[&::-webkit-details-marker]:hidden",
              ].join(" ")}
            >
              <span aria-hidden="true" className="h-px w-4 bg-ink" />
              <span aria-hidden="true" className="h-px w-4 bg-ink" />
              <span aria-hidden="true" className="h-px w-4 bg-ink" />
            </summary>

            <nav
              aria-label="منوی اصلی موبایل"
              className={[
                "absolute inset-x-5 top-full mt-2",
                "rounded-2xl border border-line",
                "bg-surface p-4 shadow-lg",
              ].join(" ")}
            >
              <NavigationItems items={items} activeHref={activeHref} mobile />
            </nav>
          </details>
        </div>
      </Container>
    </Container>
  );
}
