"use client";

import { usePathname } from "next/navigation";
import { Header } from "./header";
import { LoginButton } from "@/components/auth/login-button";
import { AssetImage } from "@/components/ui/asset-image";
import { navigationItems } from "@/config/navigation";
import { assets } from "@/config/assets";
import { informationRoutes } from "@/config/site-information";

const transparentPaths: ReadonlySet<string> = new Set([
  "/third-party-insurance",
  "/travel-insurance",
  "/body-insurance",
  ...Object.values(informationRoutes),
]);

/** Shared site header; the active item follows client navigation between pages. */
export function SiteHeader() {
  const pathname = usePathname();

  return (
    <Header
      logo={{ src: assets.logo, alt: "بیمه، صفحه اصلی" }}
      items={navigationItems}
      activeHref={pathname}
      transparent={transparentPaths.has(pathname)}
      action={
        <LoginButton
          icon={
            <AssetImage
              src={assets.icons.user}
              alt=""
              width={16}
              height={16}
              fallback={
                <span className="flex h-4 w-4 flex-col items-center justify-end gap-0.5">
                  <span className="size-1.5 rounded-full border border-current" />
                  <span className="h-1.5 w-3 rounded-t-full border border-current" />
                </span>
              }
            />
          }
        />
      }
    />
  );
}
