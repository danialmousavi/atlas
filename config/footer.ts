import { assets } from "./assets";
import { informationRoutes } from "./site-information";
import type { FooterProps } from "@/components/layout/Footer/footer";

export const footerContent = {
  logo: { src: assets.logo, alt: "دات‌وان بیمه، صفحه اصلی", href: "/" },
  description:
    "دات‌وان بیمه، سامانه آنلاین مقایسه و خرید انواع بیمه‌نامه با امکان پرداخت اقساطی، فرآیند خرید آسان و پشتیبانی در مسیر انتخاب تا دریافت بیمه‌نامه.",
  groups: [
    {
      id: "insurance",
      title: "بیمه‌ها",
      links: [
        { id: "third-party", label: "شخص ثالث", href: "/third-party-insurance" },
        { id: "body-insurance", label: "بدنه", href: "/body-insurance" },
        // { id: "motorcycle", label: "موتورسیکلت", href: "/motorcycle-insurance" }
        { id: "travel", label: "مسافرتی", href: "/travel-insurance" },
      ],
    },
    {
      id: "company",
      title: "دات‌وان بیمه",
      links: [
        { id: "about", label: "درباره ما", href: informationRoutes.about },
        { id: "academy", label: "آکادمی بیمه", href: "/#academy" },
        { id: "contact", label: "تماس با ما" },
      ],
    },
    {
      id: "support",
      title: "پشتیبانی",
      links: [
        { id: "tracking", label: "پیگیری سفارش", href: "/user-dashboard/orders" },
        { id: "faq", label: "سؤالات متداول", href: informationRoutes.faq },
        { id: "terms", label: "قوانین و مقررات", href: informationRoutes.terms },
      ],
    },
  ],
  trustBadges: [
    { id: "license", label: "نشان مجوز", src: assets.trust.license },
    { id: "enamad", label: "نماد اعتماد", src: assets.trust.enamad },
  ],
  copyright: "تمامی حقوق این وب‌سایت متعلق به دات‌وان بیمه است.",
} as const satisfies FooterProps;
