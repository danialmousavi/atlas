export type DashboardSectionId = "profile" | "policies" | "orders";

export interface DashboardNavigationItem {
  id: DashboardSectionId;
  label: string;
  href: string;
  icon: "user" | "shield" | "receipt";
}
