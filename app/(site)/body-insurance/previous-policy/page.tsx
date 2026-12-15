import type { Metadata } from "next";
import { toJalaali } from "jalaali-js";
import { Container } from "@/components/layout/container";
import { BodyPreviousPolicyFlow } from "@/components/body-insurance/body-previous-policy-flow";

export const metadata: Metadata = { title: "سوابق بیمه بدنه" };

/** Render the next quote page with the current range of policy expiry years. */
export default function BodyPreviousPolicyPage() {
  const { jy } = toJalaali(new Date());
  return (
    <Container className="min-h-[calc(100svh_-_var(--header-height))] pt-6 pb-12" dir="rtl">
      <BodyPreviousPolicyFlow latestYear={jy + 1} />
    </Container>
  );
}
