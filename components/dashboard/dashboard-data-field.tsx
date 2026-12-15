import styles from "./dashboard-data.module.css";

interface DashboardDataFieldProps {
  label: string;
  value: string | null;
  className?: string;
}

/** Read-only label/value field shared by profile and future order detail views. */
export function DashboardDataField({ label, value, className }: DashboardDataFieldProps) {
  return (
    <div className={[styles.dataField, className].filter(Boolean).join(" ")}>
      <span>{label}</span>
      <strong>{value ?? "-"}</strong>
    </div>
  );
}
