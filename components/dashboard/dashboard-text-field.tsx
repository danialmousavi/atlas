import type { ChangeEvent } from "react";
import styles from "./dashboard-data.module.css";

interface DashboardTextFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  multiline?: boolean;
  inputMode?: "email" | "numeric" | "tel" | "text";
  className?: string;
}

/** Form field styled to match the read-only dashboard data field. */
export function DashboardTextField({
  label,
  value,
  onChange,
  error,
  multiline = false,
  inputMode = "text",
  className,
}: DashboardTextFieldProps) {
  const sharedProps = {
    value,
    onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      onChange(event.target.value),
    "aria-invalid": Boolean(error),
    "aria-describedby": error ? `${label}-error` : undefined,
  };
  return (
    <label
      className={[styles.dataField, error ? styles.invalidField : "", className]
        .filter(Boolean)
        .join(" ")}
    >
      <span>{label}</span>
      {multiline ? (
        <textarea {...sharedProps} rows={3} />
      ) : (
        <input {...sharedProps} type="text" inputMode={inputMode} />
      )}
      {error && <small id={`${label}-error`}>{error}</small>}
    </label>
  );
}
