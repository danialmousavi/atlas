import type { UserOrder, UserPolicy, UserProfile } from "@/types/user-dashboard";

/** Temporary data source; replace these exports with authenticated API data later. */
export const mockUserProfile: UserProfile = {
  fullName: "سینا دالایی",
  mobileNumber: "۰۹۱۲۱۰۷۵۰۵۴",
  nationalId: null,
  email: null,
  province: null,
  city: null,
  address: null,
};

const samplePolicy: UserPolicy = {
  id: "policy-10000012",
  insuranceType: "بیمه بدنه",
  orderNumber: "۱۰۰۰۰۰۱۲",
  vehicleName: "BYD",
  insurerName: "بیمه دات‌وان",
  expiryDate: "۱۴۰۶/۰۵/۱۵",
  status: "active",
};

export const mockUserPolicies: readonly UserPolicy[] = [samplePolicy];

export const mockUserOrders: readonly UserOrder[] = [
  { ...samplePolicy, status: "pending-issue", createdAt: "۱۴۰۵/۰۵/۱۵" },
];
