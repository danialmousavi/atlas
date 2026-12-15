import type { DashboardNavigationItem } from "@/types/dashboard";

export const dashboardNavigation: readonly DashboardNavigationItem[] = [
  { id: "profile", label: "اطلاعات شخصی", href: "/user-dashboard", icon: "user" },
  { id: "policies", label: "بیمه‌های من", href: "/user-dashboard/policies", icon: "shield" },
  { id: "orders", label: "پیگیری سفارش", href: "/user-dashboard/orders", icon: "receipt" },
];

/** Mock identity until the authentication API is connected. */
export const dashboardUserPreview = {
  name: "سینا دالایی",
  mobileNumber: "۰۹۱۲۱۰۷۵۰۵۴",
} as const;
