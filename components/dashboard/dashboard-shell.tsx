import type { ReactNode } from "react";
import { DashboardHeader } from "./dashboard-header";
import { DashboardSidebar } from "./dashboard-sidebar";
import styles from "./dashboard-layout.module.css";

export function DashboardShell({ children }: { children: ReactNode }) {
  return (
    <div className={styles.page}>
      <DashboardHeader />
      <main id="main-content" className={styles.dashboard}>
        <DashboardSidebar />
        {children}
      </main>
    </div>
  );
}
