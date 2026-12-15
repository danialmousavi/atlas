import { connection } from "next/server";
import { mockUserOrders, mockUserPolicies } from "@/config/dashboard-mock-data";
import type { UserOrder, UserPolicy } from "@/types/user-dashboard";

/**
 * Server-side data boundary for authenticated dashboard endpoints.
 * Replace the mock return values with the backend client once authentication is available.
 */
export async function getUserPolicies(): Promise<readonly UserPolicy[]> {
  await connection();
  return mockUserPolicies;
}

export async function getUserOrders(): Promise<readonly UserOrder[]> {
  await connection();
  return mockUserOrders;
}
