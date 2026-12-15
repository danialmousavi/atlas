"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { dashboardNavigation, dashboardUserPreview } from "@/config/dashboard";
import { endDemoSession, selectDemoSession } from "@/store/features/auth/auth-slice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { DashboardIcon } from "./dashboard-icons";
import styles from "./dashboard-layout.module.css";

export function DashboardSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const account = useAppSelector(selectDemoSession);

  /** End the current session and return to the site home. */
  function signOut() {
    dispatch(endDemoSession());
    router.replace("/");
  }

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
        {account && (
          <button
            type="button"
            className={`${styles.navigationLink} ${styles.signOut}`}
            onClick={signOut}
          >
            خروج از حساب
          </button>
        )}
      </nav>
    </aside>
  );
}
