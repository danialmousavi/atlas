import type { Metadata } from "next";
import { DashboardContentFrame } from "@/components/dashboard/dashboard-content-frame";
import { UserProfileDetails } from "@/components/dashboard/user-profile-details";

export const metadata: Metadata = { title: "اطلاعات شخصی | بیمه" };

export default function UserDashboardPage() {
  return (
    <DashboardContentFrame title="اطلاعات شخصی">
      <UserProfileDetails />
    </DashboardContentFrame>
  );
}
