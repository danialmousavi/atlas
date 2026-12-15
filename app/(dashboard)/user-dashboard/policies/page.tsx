import type { Metadata } from "next";
import { DashboardContentFrame } from "@/components/dashboard/dashboard-content-frame";
import { DashboardOwnedPolicies } from "@/components/dashboard/dashboard-owned-policies";
import { getUserPolicies } from "@/lib/user-dashboard-data";

export const metadata: Metadata = { title: "بیمه‌های من | بیمه" };

export default async function UserPoliciesPage() {
  const policies = await getUserPolicies();

  return (
    <DashboardContentFrame title="بیمه‌های من">
      <DashboardOwnedPolicies policies={policies} />
    </DashboardContentFrame>
  );
}
