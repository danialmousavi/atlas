"use client";

import { useCallback, useSyncExternalStore } from "react";
import {
  demoPolicyKey,
  parseDemoPolicies,
  readDemoPolicies,
  subscribeToDemoPolicies,
} from "@/lib/demo-policies";
import { selectDemoSession } from "@/store/features/auth/auth-slice";
import { useAppSelector } from "@/store/hooks";
import type { UserPolicy } from "@/types/user-dashboard";
import { DashboardPolicyList } from "./dashboard-policy-list";

/** Show locally completed purchases alongside the existing dashboard data. */
export function DashboardOwnedPolicies({ policies }: { policies: readonly UserPolicy[] }) {
  const phone = useAppSelector(selectDemoSession)?.phone;
  const key = demoPolicyKey(phone);
  const subscribe = useCallback(
    (callback: () => void) => subscribeToDemoPolicies(key, callback),
    [key],
  );
  const getSnapshot = useCallback(() => readDemoPolicies(key), [key]);
  const purchases = parseDemoPolicies(useSyncExternalStore(subscribe, getSnapshot, () => "[]"));

  return (
    <DashboardPolicyList
      policies={[...purchases, ...policies]}
      emptyMessage="هنوز بیمه‌ای برای نمایش ندارید."
    />
  );
}
