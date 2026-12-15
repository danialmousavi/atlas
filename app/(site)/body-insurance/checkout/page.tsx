import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BodyCheckout } from "@/components/body-insurance/checkout/body-checkout";
import { getDemoBodyOffers } from "@/config/body-price-list";

export const metadata: Metadata = { title: "تکمیل اطلاعات بیمه بدنه" };

/** Open the owner information form for an offer from the body insurance price list. */
export default async function BodyCheckoutPage({
  searchParams,
}: {
  searchParams: Promise<{ offer?: string | string[]; payment?: string | string[] }>;
}) {
  const { offer, payment } = await searchParams;
  if (typeof offer !== "string" || !getDemoBodyOffers(0, 0).some(({ id }) => id === offer)) {
    notFound();
  }

  return <BodyCheckout key={offer} offerId={offer} paymentFails={payment === "failed"} />;
}
