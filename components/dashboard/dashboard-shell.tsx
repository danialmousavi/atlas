import { Suspense, type ReactNode } from "react";
import { SiteHeader } from "@/components/layout/Header/site-header";
import { DashboardSidebar } from "./dashboard-sidebar";
import styles from "./dashboard-layout.module.css";

export function DashboardShell({ children }: { children: ReactNode }) {
  return (
    <div className={styles.page}>
      <Suspense>
        <SiteHeader />
      </Suspense>
      <main id="main-content" className={styles.dashboard}>
        <DashboardSidebar />
        {children}
      </main>
    </div>
  );
}
