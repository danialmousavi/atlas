import type { Metadata } from "next";
import { DashboardContentFrame } from "@/components/dashboard/dashboard-content-frame";
import { DashboardPolicyList } from "@/components/dashboard/dashboard-policy-list";
import { getUserPolicies } from "@/lib/user-dashboard-data";

export const metadata: Metadata = { title: "بیمه‌های من | بیمه" };

export default async function UserPoliciesPage() {
  const policies = await getUserPolicies();

  return (
    <DashboardContentFrame title="بیمه‌های من">
      <DashboardPolicyList policies={policies} emptyMessage="هنوز بیمه‌ای برای نمایش ندارید." />
    </DashboardContentFrame>
  );
}
