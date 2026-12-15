"use client";

import { Formik, Form } from "formik";
import { useId, useState } from "react";
import { CheckoutActions } from "@/components/ui/checkout/checkout-actions";
import { CheckoutLayout } from "@/components/ui/checkout/checkout-layout";
import { CheckoutPanel } from "@/components/ui/checkout/checkout-panel";
import { CheckoutDelivery } from "@/components/ui/checkout/checkout-delivery";
import { CheckoutPayment } from "@/components/ui/checkout/checkout-payment";
import { useDemoPolicyPurchase } from "@/components/ui/checkout/use-demo-policy-purchase";
import { bodyCheckoutSteps } from "@/config/body-checkout";
import { getDemoBodyOffers } from "@/config/body-price-list";
import { travelAssets } from "@/config/travel-assets";
import { validateForm } from "@/config/zod/auth/validate-form";
import { ownerSchema } from "@/config/zod/body-insurance/owner";
import { emptyBirthDates } from "@/lib/checkout-birth-date";
import {
  selectConfirmedBodyQuote,
  selectConfirmedBodyValuation,
} from "@/store/features/body-insurance/body-quote-slice";
import { useAppSelector } from "@/store/hooks";
import { BodyCheckoutSummary } from "./body-checkout-summary";
import { BodyCheckoutDialog } from "./body-checkout-dialog";
import { OwnerPersonal, OwnerAddress } from "./owner-fields";
import { OwnerDocuments } from "./owner-documents";
import styles from "./body-checkout.module.css";

const initialValues = {
  firstName: "",
  lastName: "",
  nationalId: "",
  mobile: "",
  birthDate: emptyBirthDates,
  province: "",
  city: "",
  postalCode: "",
  address: "",
  front: null as File | null,
  back: null as File | null,
  registration: null as File | null,
};

export type OwnerValues = typeof initialValues;

const icons = travelAssets.checkout;

/** Apply the sample code shown in the body insurance design. */
function resolveDiscount(code: string, price: number) {
  return ["DSAKPI4F", "DEMO10"].includes(code.toUpperCase()) ? Math.round(price / 10) : 0;
}

/** Run the checkout for the selected quote, retaining form data when going back. */
export function BodyCheckout({
  offerId,
  paymentFails,
}: {
  offerId: string;
  paymentFails: boolean;
}) {
  const formId = useId();
  const [step, setStep] = useState(0);
  const [dialog, setDialog] = useState<"inspection" | "success" | "failure" | null>(null);
  const [owner, setOwner] = useState(initialValues);
  const [delivery, setDelivery] = useState({ emailEnabled: false, email: "" });
  const [discountCode, setDiscountCode] = useState("");
  const savePolicy = useDemoPolicyPurchase();
  const vehicle = useAppSelector(selectConfirmedBodyQuote)?.details;
  const valuation = useAppSelector(selectConfirmedBodyValuation)?.value;
  const offers = getDemoBodyOffers(
    valuation ? Number(valuation.marketPrice) : 2_000_000_000,
    valuation?.hasAccessories ? Number(valuation.accessoriesPrice) : 0,
  );
  const offer = offers.find(({ id }) => id === offerId);

  /** Open a step and position its content at the start of the viewport. */
  function navigate(next: number) {
    setDialog(null);
    setStep(next);
    window.scrollTo(0, 0);
  }

  if (!offer) return null;
  return (
    <CheckoutLayout
      steps={bodyCheckoutSteps}
      currentStep={step}
      selectIcon={icons.expand}
      sidebar={step > 0 ? <BodyCheckoutSummary offer={offer} owner={owner} /> : undefined}
      reverse={step > 0}
    >
      {step === 0 && (
        <Formik
          initialValues={owner}
          validate={validateForm(ownerSchema)}
          onSubmit={(values) => {
            setOwner(values);
            setDialog("inspection");
          }}
        >
          {({ values }) => (
            <>
              <h1 className={styles.title}>اطلاعات صاحب خودرو را وارد نمایید.</h1>
              <Form id={formId} className={styles.form}>
                <OwnerPersonal />
                <OwnerAddress />
                <CheckoutPanel title="بارگذاری مدارک" className={styles.panel}>
                  <OwnerDocuments />
                </CheckoutPanel>
              </Form>
              <CheckoutActions
                form={formId}
                backHref="/body-insurance/price-list"
                backLabel="بازگشت به مرحله قبل"
                backIcon={travelAssets.checkout.back}
                submitLabel="ادامه خرید"
                disabled={!ownerSchema.safeParse(values).success}
                spread
              />
            </>
          )}
        </Formik>
      )}
      {step === 1 && (
        <div className={styles.delivery}>
          <h1 className="sr-only">نحوه دریافت بیمه بدنه</h1>
          <CheckoutDelivery
            form={formId}
            value={delivery}
            icons={icons}
            onChange={setDelivery}
            onContinue={() => navigate(2)}
          />
          <CheckoutActions form={formId} backIcon={icons.back} onBack={() => navigate(0)} />
        </div>
      )}
      {step === 2 && (
        <>
          <h1 className="sr-only">بررسی و پرداخت بیمه بدنه</h1>
          <CheckoutPayment
            form={formId}
            price={offer.price}
            icons={{ ...icons, method: icons.payment, details: icons.paymentDetails }}
            discountCode={discountCode}
            onDiscountCodeChange={setDiscountCode}
            resolveDiscount={resolveDiscount}
            onBack={() => navigate(1)}
            onConfirm={() => {
              if (paymentFails) {
                setDialog("failure");
                return;
              }
              savePolicy({
                insuranceType: "بیمه بدنه",
                insurerName: offer.provider,
                vehicleName: vehicle ? `${vehicle.brand} / ${vehicle.model}` : "جک / J4",
              });
              setDialog("success");
            }}
            submitLabel="پرداخت"
            note="پرداخت به معنای موافقت با قوانین عمومی بیمه‌نامه و شرایط و قوانین سایت دات‌وان است."
          />
        </>
      )}
      <BodyCheckoutDialog
        mode={dialog}
        onClose={() => setDialog(null)}
        onContinue={() => navigate(1)}
      />
    </CheckoutLayout>
  );
}
