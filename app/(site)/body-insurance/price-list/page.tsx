import type { Metadata } from "next";
import { BodyPriceList } from "@/components/body-insurance/body-price-list";

export const metadata: Metadata = { title: "لیست قیمت بیمه بدنه" };

/** Render the body insurance demo price list. */
export default function BodyPriceListPage() {
  return <BodyPriceList />;
}
