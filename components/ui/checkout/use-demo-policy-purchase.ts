"use client";

import { useRef } from "react";
import { demoPolicyKey, recordDemoPolicy } from "@/lib/demo-policies";
import { selectDemoSession } from "@/store/features/auth/auth-slice";
import { useAppSelector } from "@/store/hooks";
import type { UserPolicy } from "@/types/user-dashboard";

type PurchasedPolicy = Pick<
  UserPolicy,
  "insuranceType" | "vehicleName" | "insurerName" | "subjectLabel"
>;

/** Generate an order ID on both HTTPS and a local HTTP demo server. */
function createPurchaseId() {
  return Array.from(window.crypto.getRandomValues(new Uint32Array(3)), (part) =>
    part.toString(16).padStart(8, "0"),
  ).join("");
}

/** Save one policy per checkout, even when the payment confirmation is repeated. */
export function useDemoPolicyPurchase() {
  const phone = useAppSelector(selectDemoSession)?.phone;
  const purchase = useRef<{ id: string; key: string } | null>(null);

  return function savePolicy(policy: PurchasedPolicy) {
    purchase.current ??= { id: createPurchaseId(), key: demoPolicyKey(phone) };
    const { key, id } = purchase.current;
    recordDemoPolicy(key, { id, ...policy });
  };
}
