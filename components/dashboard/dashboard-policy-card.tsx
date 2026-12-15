import type { UserPolicy } from "@/types/user-dashboard";
import { DashboardStatusBadge } from "./dashboard-status-badge";
import styles from "./dashboard-data.module.css";

const labels = {
  orderNumber: "شماره سفارش",
  vehicleName: "وسیله نقلیه",
  insurerName: "شرکت بیمه‌گر",
  expiryDate: "تاریخ انقضا",
} as const;

/** Shared policy snapshot for both “My policies” and “Order tracking”. */
export function DashboardPolicyCard({ policy }: { policy: UserPolicy }) {
  const values = [
    [labels.orderNumber, policy.orderNumber],
    [policy.subjectLabel ?? labels.vehicleName, policy.vehicleName],
    [labels.insurerName, policy.insurerName],
    [labels.expiryDate, policy.expiryDate],
  ] as const;

  return (
    <article className={styles.policyCard}>
      <header>
        <h2>
          <VehicleIcon />
          {policy.insuranceType}
        </h2>
        <DashboardStatusBadge status={policy.status} />
      </header>
      <dl>
        {values.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </article>
  );
}

function VehicleIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M5 16h14l-1.4-5.2a2 2 0 0 0-1.9-1.5H8.3a2 2 0 0 0-1.9 1.5L5 16Z" />
      <path d="M4 16h16v2.5a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5V16ZM7 20v1M17 20v1M8 13h.01M16 13h.01" />
    </svg>
  );
}
