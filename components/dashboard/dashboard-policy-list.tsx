import type { UserPolicy } from "@/types/user-dashboard";
import { DashboardPolicyCard } from "./dashboard-policy-card";
import styles from "./dashboard-policy-list.module.css";

interface DashboardPolicyListProps {
  policies: readonly UserPolicy[];
  emptyMessage: string;
}

/** Reusable list state for policy history and order tracking. */
export function DashboardPolicyList({ policies, emptyMessage }: DashboardPolicyListProps) {
  if (!policies.length) return <p className={styles.empty}>{emptyMessage}</p>;
  return (
    <div className={styles.list}>
      {policies.map((policy) => (
        <DashboardPolicyCard key={policy.id} policy={policy} />
      ))}
    </div>
  );
}
