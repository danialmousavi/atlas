import { bodyAssets } from "@/config/body-insurance";

export interface BodyPolicyHistory {
  insurer: string;
  logo?: string;
  start: string;
  end: string;
  thirdPartyDiscount: number;
  driverDiscount: number;
}

export type BodyLookupResult =
  { status: "found"; history: BodyPolicyHistory } | { status: "unavailable" };

/** Return the sample policy for the local demo without contacting a server. */
export function simulateBodyPolicyLookup(): BodyLookupResult {
  return {
    status: "found",
    history: {
      insurer: "بیمه دی",
      logo: bodyAssets.dayLogo,
      start: "1405/05/25",
      end: "1406/05/25",
      thirdPartyDiscount: 15,
      driverDiscount: 15,
    },
  };
}
