import { Form, Formik } from "formik";
import { loginPhoneSchema } from "@/config/zod/auth/login-phone";
import { validateForm } from "@/config/zod/auth/validate-form";
import { demoAccount } from "@/config/auth-demo";
import { persianDigits } from "@/lib/vehicle-quote";
import { AuthFormHeader } from "./auth-form-header";
import { AuthInput } from "./auth-input";
import type { AuthStepProps } from "./auth-flow";
import { LoginFormActions } from "./login-form-actions";
import styles from "./auth-form.module.css";

interface PhoneProps extends AuthStepProps {
  initialPhone: string;
  onContinue: (phone: string) => void;
}

/** Restore the previous number when the user returns to edit it. */
export function LoginPhoneForm({ initialPhone, onContinue, ...header }: PhoneProps) {
  return (
    <Formik
      initialValues={{ phone: initialPhone }}
      validateOnMount
      validate={validateForm(loginPhoneSchema)}
      onSubmit={(values) => onContinue(loginPhoneSchema.parse(values).phone)}
    >
      <Form dir="rtl" className={styles.form}>
        <AuthFormHeader {...header} centered title="ورود/ثبت نام در دات‌وان بیمه">
          شمارهٔ ورود دمو <bdi dir="ltr">{persianDigits(demoAccount.phone)}</bdi> است. برای ثبت‌نام
          از یک شمارهٔ آزمایشی دیگر استفاده کنید.
        </AuthFormHeader>
        <div className={styles.field}>
          <AuthInput
            name="phone"
            label="شماره موبایل"
            type="tel"
            inputMode="tel"
            autoComplete="tel-national"
            autoFocus
            maxLength={11}
          />
        </div>
        <LoginFormActions onBack={header.onClose} />
      </Form>
    </Formik>
  );
}
