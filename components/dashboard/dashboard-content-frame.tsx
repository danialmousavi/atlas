import type { ReactNode } from "react";
import styles from "./dashboard-layout.module.css";

interface DashboardContentFrameProps {
  title: string;
  children?: ReactNode;
}

/** Shared empty content canvas; each dashboard section fills it in its own task. */
export function DashboardContentFrame({ title, children }: DashboardContentFrameProps) {
  return (
    <section className={styles.contentFrame} aria-labelledby="dashboard-section-title">
      <h1 id="dashboard-section-title">{title}</h1>
      <div className={styles.contentDivider} />
      <div className={styles.contentBody}>{children}</div>
    </section>
  );
}
