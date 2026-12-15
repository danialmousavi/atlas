import type { Metadata } from "next";
import { DashboardContentFrame } from "@/components/dashboard/dashboard-content-frame";
import { DashboardPolicyList } from "@/components/dashboard/dashboard-policy-list";
import { getUserOrders } from "@/lib/user-dashboard-data";

export const metadata: Metadata = { title: "پیگیری سفارش | بیمه" };

export default async function UserOrdersPage() {
  const orders = await getUserOrders();

  return (
    <DashboardContentFrame title="پیگیری سفارش">
      <DashboardPolicyList policies={orders} emptyMessage="سفارشی برای پیگیری ندارید." />
    </DashboardContentFrame>
  );
}
