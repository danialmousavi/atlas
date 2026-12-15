"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { dashboardNavigation, dashboardUserPreview } from "@/config/dashboard";
import { selectDemoSession } from "@/store/features/auth/auth-slice";
import { useAppSelector } from "@/store/hooks";
import { DashboardIcon } from "./dashboard-icons";
import styles from "./dashboard-layout.module.css";

export function DashboardSidebar() {
  const pathname = usePathname();
  const account = useAppSelector(selectDemoSession);

  return (
    <aside className={styles.sidebar} aria-label="منوی حساب کاربری">
      <div className={styles.accountSummary}>
        <strong>{account?.fullName ?? dashboardUserPreview.name}</strong>
        <span dir="ltr">{account?.phone ?? dashboardUserPreview.mobileNumber}</span>
      </div>
      <nav className={styles.navigation}>
        {dashboardNavigation.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.id}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={active ? styles.navigationActive : styles.navigationLink}
            >
              <DashboardIcon name={item.icon} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
