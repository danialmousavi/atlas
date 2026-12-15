import type { PolicyStatus } from "@/types/user-dashboard";
import styles from "./dashboard-data.module.css";

const statusLabels: Record<PolicyStatus, string> = {
  active: "معتبر",
  "pending-issue": "در انتظار صدور",
};

export function DashboardStatusBadge({ status }: { status: PolicyStatus }) {
  return (
    <span className={status === "active" ? styles.activeStatus : styles.pendingStatus}>
      {statusLabels[status]}
    </span>
  );
}
