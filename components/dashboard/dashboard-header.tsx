"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { AssetImage } from "@/components/ui/asset-image";
import { Button } from "@/components/ui/button";
import { assets } from "@/config/assets";
import { dashboardUserPreview } from "@/config/dashboard";
import { endDemoSession, selectDemoSession } from "@/store/features/auth/auth-slice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import styles from "./dashboard-layout.module.css";

export function DashboardHeader() {
  const account = useAppSelector(selectDemoSession);
  const dispatch = useAppDispatch();
  const router = useRouter();

  /** Clear the demo session and return to the landing page. */
  function signOut() {
    dispatch(endDemoSession());
    router.replace("/");
  }

  return (
    <header className={styles.header}>
      <Link href="/" className={styles.logo} aria-label="بازگشت به صفحه اصلی">
        <AssetImage src={assets.logo} alt="بیمه" width={64} height={60} />
      </Link>
      <nav className={styles.breadcrumb} aria-label="مسیر صفحه">
        <Link href="/">صفحه اصلی</Link>
        <span aria-hidden="true">/</span>
        <span>بیمه بدنه</span>
      </nav>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className={styles.userButton}
        onClick={account ? signOut : undefined}
      >
        {account ? "خروج از حساب" : dashboardUserPreview.name}
      </Button>
    </header>
  );
}
