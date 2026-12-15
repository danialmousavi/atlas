export type InsuranceMenuCategoryIcon = "vehicle" | "property" | "person" | "liability";

export interface InsuranceMegaMenuCategory {
  id: string;
  title: string;
  icon: InsuranceMenuCategoryIcon;
  items: readonly { label: string; href?: string }[];
}
