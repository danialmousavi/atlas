"use client";

import { useId, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { CheckoutActions } from "@/components/ui/checkout/checkout-actions";
import {
  CheckoutDelivery,
  type CheckoutDeliveryValue,
} from "@/components/ui/checkout/checkout-delivery";
import { CheckoutLayout } from "@/components/ui/checkout/checkout-layout";
import { CheckoutPanel } from "@/components/ui/checkout/checkout-panel";
import { CheckoutPayment } from "@/components/ui/checkout/checkout-payment";
import { useDemoPolicyPurchase } from "@/components/ui/checkout/use-demo-policy-purchase";
import { CheckoutItems, CheckoutSummary } from "@/components/ui/checkout/checkout-summary";
import { formatNumber } from "@/components/ui/price-list/price-list-format";
import type { PriceListOffer } from "@/components/ui/price-list/price-list-types";
import { travelAssets } from "@/config/travel-assets";
import { travelDurations } from "@/config/travel-quote";
import type { TravelQuote } from "@/lib/travel-quote-query";
import { TravelPassengersForm } from "./travel-passengers-form";
import {
  checkoutAgeGroups,
  newPassenger,
  passengersFromQuote,
  travelDemoDiscount,
  type CheckoutAgeGroup,
} from "./travel-travelers";
import styles from "./travel-checkout.module.css";

const icons = travelAssets.checkout;
const steps = [
  { label: "تأیید اطلاعات", icon: icons.identity },
  { label: "نحوه دریافت", icon: icons.delivery },
  { label: "بررسی و پرداخت", icon: icons.payment },
];

/** Connect the shared checkout steps to the travel product and keep demo state in memory. */
export function TravelCheckout({
  quote,
  offer,
  pricePerPassenger,
  resultsHref,
}: {
  quote: TravelQuote;
  offer: PriceListOffer;
  pricePerPassenger: number;
  resultsHref: string;
}) {
  const formId = useId();
  const nextPassengerId = useRef(0);
  const [step, setStep] = useState(0);
  const [passengers, setPassengers] = useState(() => passengersFromQuote(quote));
  const [delivery, setDelivery] = useState<CheckoutDeliveryValue>({
    emailEnabled: false,
    email: "",
  });
  const [discountCode, setDiscountCode] = useState("");
  const savePolicy = useDemoPolicyPurchase();

  const duration = travelDurations.find(({ id }) => id === quote.duration)?.label ?? "";
  const limit = offer.attributes.limit;
  const coverage = typeof limit === "number" ? `${formatNumber(limit)} هزار یورو` : "";
  const total = passengers.length * pricePerPassenger;
  const groupItems = checkoutAgeGroups.flatMap(({ id, label }) => {
    const count = passengers.filter((passenger) => passenger.group === id).length;
    return count
      ? [
          {
            label: `${label} (${formatNumber(count)} نفر)`,
            value: `${formatNumber(count * pricePerPassenger)} تومان`,
          },
        ]
      : [];
  });

  /** Move between steps while keeping passenger, delivery and discount values in the parent. */
  function navigate(next: number) {
    setStep(next);
    window.scrollTo(0, 0);
  }

  /** Append a passenger with a stable key that survives removals. */
  function addPassenger(group: CheckoutAgeGroup) {
    const passenger = newPassenger(`added-${nextPassengerId.current++}`, group);
    setPassengers((current) => [...current, passenger]);
  }

  const sidebar =
    step === 0 ? (
      <CheckoutPanel className={styles.priceSummary}>
        <CheckoutItems items={groupItems} />
        <CheckoutActions
          form={formId}
          note="با تأیید و ادامه خرید، بررسی سفارش آزمایشی را ادامه می‌دهید."
        />
      </CheckoutPanel>
    ) : (
      <CheckoutSummary
        provider={offer.provider}
        logo={offer.logo}
        detailsIcon={icons.expand}
        items={[
          { label: "مقصد", value: quote.countries.join("، ") },
          { label: "تعداد مسافران", value: `${formatNumber(passengers.length)} نفر` },
          { label: "مدت سفر (اعتبار بیمه‌نامه)", value: duration },
          { label: "سقف خسارت پرداختی", value: coverage },
        ]}
        details={[
          ...offer.facts.filter(({ label }) => label !== "سقف خسارت پرداختی"),
          ...groupItems,
        ]}
      />
    );

  return (
    <CheckoutLayout
      steps={steps}
      currentStep={Math.min(step, 2)}
      sidebar={sidebar}
      reverse={step !== 0}
      selectIcon={icons.expand}
    >
      {step === 0 && (
        <TravelPassengersForm
          form={formId}
          provider={offer.provider}
          logo={offer.logo}
          coverage={coverage}
          resultsHref={resultsHref}
          passengers={passengers}
          onChange={setPassengers}
          onAdd={addPassenger}
          onContinue={() => navigate(1)}
        />
      )}
      {step === 1 && (
        <div className={styles.delivery}>
          <h1 className="sr-only">نحوه دریافت بیمه مسافرتی</h1>
          <CheckoutDelivery
            form={formId}
            value={delivery}
            icons={{ account: icons.account, email: icons.email }}
            onChange={setDelivery}
            onContinue={() => navigate(2)}
          />
          <CheckoutActions form={formId} backIcon={icons.back} onBack={() => navigate(0)} />
        </div>
      )}
      {step === 2 && (
        <>
          <h1 className="sr-only">بررسی و پرداخت بیمه مسافرتی</h1>
          <CheckoutPayment
            form={formId}
            price={total}
            icons={{
              method: icons.payment,
              online: icons.online,
              discount: icons.discount,
              details: icons.paymentDetails,
              back: icons.back,
            }}
            discountCode={discountCode}
            onDiscountCodeChange={setDiscountCode}
            resolveDiscount={travelDemoDiscount}
            onBack={() => navigate(1)}
            onConfirm={() => {
              savePolicy({
                insuranceType: "بیمه مسافرتی",
                insurerName: offer.provider,
                vehicleName: quote.countries.join("، "),
                subjectLabel: "مقصد",
              });
              navigate(3);
            }}
          />
        </>
      )}
      {step === 3 && (
        <CheckoutPanel title="سفارش آزمایشی ثبت شد">
          <p role="status" className={styles.completion}>
            پرداخت و صدور بیمه‌نامه در دمو شبیه‌سازی می‌شوند.
          </p>
          <Button href="/user-dashboard/policies" size="sm">
            بیمه‌های من
          </Button>
          <Button href={resultsHref} size="sm" variant="outline">
            بازگشت به لیست قیمت
          </Button>
        </CheckoutPanel>
      )}
    </CheckoutLayout>
  );
}
