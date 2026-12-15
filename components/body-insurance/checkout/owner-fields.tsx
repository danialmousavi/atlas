import { useField, useFormikContext } from "formik";
import { useId } from "react";
import { AssetImage } from "@/components/ui/asset-image";
import { CheckoutBirthDate } from "@/components/ui/checkout/checkout-birth-date";
import { CheckoutField } from "@/components/ui/checkout/checkout-field";
import { CheckoutPanel } from "@/components/ui/checkout/checkout-panel";
import checkoutStyles from "@/components/ui/checkout/checkout.module.css";
import { provinceOptions } from "@/config/body-checkout";
import { travelAssets } from "@/config/travel-assets";
import type { OwnerValues } from "./body-checkout";
import styles from "./body-checkout.module.css";

/** Show the contextual instruction above a group of fields. */
function OwnerNotice({ children, warning }: { children: string; warning?: boolean }) {
  return (
    <p className={styles.notice} data-warning={warning}>
      <AssetImage src={travelAssets.checkout.notice} alt="" width={18} height={18} />
      {children}
    </p>
  );
}

/** Connect an owner field to Formik and show its format error after blur. */
function OwnerField({
  name,
  label,
  placeholder,
  digits,
  hint,
}: {
  name: "firstName" | "lastName" | "nationalId" | "mobile" | "city" | "postalCode";
  label: string;
  placeholder: string;
  digits?: number;
  hint?: string;
}) {
  const [field, meta] = useField<string>(name);
  const id = useId();
  const invalid = meta.touched && !!meta.error;
  return (
    <div className={styles.field}>
      <CheckoutField
        {...field}
        label={label}
        placeholder={placeholder}
        inputMode={digits ? "numeric" : undefined}
        maxLength={digits}
        autoComplete={name === "mobile" ? "tel-national" : undefined}
        aria-invalid={invalid}
        aria-describedby={hint || invalid ? id : undefined}
        required
      />
      {(hint || invalid) && (
        <p id={id} className={styles.hint} data-error={invalid}>
          {invalid
            ? digits
              ? `${label} را با ${digits.toLocaleString("fa-IR")} رقم وارد کنید.`
              : `${label} را وارد کنید.`
            : hint}
        </p>
      )}
    </div>
  );
}

/** Render the legal owner's identity and Gregorian date of birth. */
export function OwnerPersonal() {
  const { values, setFieldValue } = useFormikContext<OwnerValues>();
  return (
    <CheckoutPanel title="اطلاعات شخصی" className={styles.panel}>
      <OwnerNotice>
        صاحب خودرو کسی است که مشخصات او در کارت خودرو یا برگه سبز درج شده است.
      </OwnerNotice>
      <div className={styles.threeColumns}>
        <OwnerField name="firstName" label="نام" placeholder="نام خود را وارد کنید" />
        <OwnerField
          name="lastName"
          label="نام‌خانوادگی"
          placeholder="نام‌خانوادگی خود را وارد کنید"
        />
        <OwnerField
          name="nationalId"
          label="کد ملی"
          placeholder="کد ملی خود را وارد کنید"
          digits={10}
        />
      </div>
      <div className={styles.personalBottom}>
        <OwnerField
          name="mobile"
          label="شماره موبایل"
          placeholder="شماره موبایل خود را وارد کنید"
          digits={11}
          hint="شماره موبایل باید به نام صاحب خودرو باشد."
        />
        <CheckoutBirthDate
          calendar="gregorian"
          numericMonth
          value={values.birthDate}
          onChange={(value) => void setFieldValue("birthDate", value)}
        />
      </div>
    </CheckoutPanel>
  );
}

/** Render the postal address from which the policy holder can be identified. */
export function OwnerAddress() {
  const [province] = useField<string>("province");
  const [address] = useField<string>("address");
  return (
    <CheckoutPanel title="آدرس مندرج در بیمه‌نامه" className={styles.panel}>
      <OwnerNotice warning>
        لطفاً در این قسمت، کد پستی ثبت‌شده در سامانه املاک و اسکان را وارد نمایید.
      </OwnerNotice>
      <div className={styles.threeColumns}>
        <CheckoutField {...province} label="استان" options={provinceOptions} required />
        <OwnerField name="city" label="شهر" placeholder="نام شهر را وارد کنید" />
        <OwnerField
          name="postalCode"
          label="کد پستی"
          placeholder="کد پستی خود را وارد کنید"
          digits={10}
        />
      </div>
      <label className={checkoutStyles.field}>
        آدرس دقیق
        <textarea
          {...address}
          className={`${checkoutStyles.control} ${styles.address}`}
          placeholder="آدرس دقیق خود را وارد کنید."
          autoComplete="street-address"
          required
        />
      </label>
    </CheckoutPanel>
  );
}
