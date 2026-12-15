import type { HeaderNavItem } from "@/components/layout/Header/header";

export const navigationItems = [
  {
    id: "home",
    label: "صفحه اصلی",
    href: "/",
  },
  {
    id: "insurance",
    label: "انواع بیمه",
    href: "/third-party-insurance",
  },
  {
    id: "companies",
    label: "شرکت‌های بیمه",
    href: "/#insurance-partners",
  },
  {
    id: "academy",
    label: "آکادمی بیمه",
    href: "/#academy",
  },
  {
    id: "tracking",
    label: "پیگیری سفارش",
    href: "/user-dashboard/orders",
  },
] satisfies readonly HeaderNavItem[];
