import type { UserPolicy } from "@/types/user-dashboard";

const empty = "[]";
const policyChange = "vista:demo-policies-change";
const memoryFallback = new Map<string, string>();

/** Separate demo policies by account, with a list for purchases made as a guest. */
export function demoPolicyKey(accountPhone?: string) {
  return `vista:demo-policies:${accountPhone ?? "guest"}`;
}

/** Get a stable snapshot for React and fall back to memory if storage is unavailable. */
export function readDemoPolicies(key: string) {
  if (typeof window === "undefined") return empty;
  const fallback = memoryFallback.get(key);
  if (fallback !== undefined) return fallback;
  try {
    return window.localStorage.getItem(key) ?? empty;
  } catch {
    return empty;
  }
}

/** Decode saved demo purchases and ignore unrecognized entries. */
export function parseDemoPolicies(snapshot: string): UserPolicy[] {
  try {
    const values: unknown = JSON.parse(snapshot);
    if (!Array.isArray(values)) return [];
    return values.filter(
      (value): value is UserPolicy =>
        value !== null &&
        typeof value === "object" &&
        typeof value.id === "string" &&
        typeof value.insuranceType === "string" &&
        typeof value.orderNumber === "string" &&
        typeof value.vehicleName === "string" &&
        typeof value.insurerName === "string" &&
        typeof value.expiryDate === "string" &&
        (value.subjectLabel === undefined || typeof value.subjectLabel === "string") &&
        (value.status === "active" || value.status === "pending-issue"),
    );
  } catch {
    return [];
  }
}

/** Refresh the policy list after a purchase in this tab or another open tab. */
export function subscribeToDemoPolicies(key: string, callback: () => void) {
  function onStorage(event: StorageEvent) {
    if (event.key === key || event.key === null) callback();
  }

  window.addEventListener("storage", onStorage);
  window.addEventListener(policyChange, callback);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(policyChange, callback);
  };
}

/** Register a successful demo purchase once for the given checkout ID. */
export function recordDemoPolicy(
  key: string,
  purchase: Pick<
    UserPolicy,
    "id" | "insuranceType" | "vehicleName" | "insurerName" | "subjectLabel"
  >,
) {
  const policies = parseDemoPolicies(readDemoPolicies(key));
  if (policies.some(({ id }) => id === purchase.id)) return;

  const saved = JSON.stringify([
    {
      ...purchase,
      orderNumber: purchase.id.slice(0, 8).toUpperCase(),
      expiryDate: "—",
      status: "pending-issue",
    } satisfies UserPolicy,
    ...policies,
  ]);
  try {
    window.localStorage.setItem(key, saved);
    memoryFallback.delete(key);
  } catch {
    memoryFallback.set(key, saved);
  }
  window.dispatchEvent(new Event(policyChange));
}
