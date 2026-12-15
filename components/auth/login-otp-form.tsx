import { Form, Formik } from "formik";
import { loginOtpSchema } from "@/config/zod/auth/login-otp";
import { validateForm } from "@/config/zod/auth/validate-form";
import { demoCode } from "@/config/auth-demo";
import { persianDigits } from "@/lib/vehicle-quote";
import type { AuthStepProps } from "./auth-flow";
import { AuthFormHeader } from "./auth-form-header";
import { AuthInput } from "./auth-input";
import { AuthTerms } from "./auth-terms";
import { LoginFormActions } from "./login-form-actions";
import { OtpTimer } from "./otp-timer";
import styles from "./auth-form.module.css";

interface OtpProps extends AuthStepProps {
  phone: string;
  deadline: number;
  onBack: () => void;
  onContinue: (code: string) => string | undefined;
  onResend: () => void;
}

/** Submit the normalized code and show any demo verification error on the field. */
export function LoginOtpForm({
  phone,
  deadline,
  onBack,
  onContinue,
  onResend,
  ...header
}: OtpProps) {
  const masked = persianDigits(phone.slice(0, 4) + " *** " + phone.slice(-4));
  return (
    <Formik
      key={deadline}
      initialValues={{ code: "" }}
      validateOnMount
      validate={validateForm(loginOtpSchema)}
      onSubmit={(values, helpers) => {
        const error = onContinue(loginOtpSchema.parse(values).code);
        if (error) helpers.setFieldError("code", error);
        helpers.setSubmitting(false);
      }}
    >
      <Form dir="rtl" className={styles.form} data-step="otp">
        <AuthFormHeader {...header} title="ورود به حساب کاربری">
          کد تأیید ارسال شده به شماره{" "}
          <button
            type="button"
            className="inline-flex items-center gap-1 align-middle text-[#52b447]"
            onClick={onBack}
            aria-label="ویرایش شماره موبایل"
          >
            <bdi dir="ltr">{masked}</bdi>
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              aria-hidden="true"
            >
              <path d="m4 16 12-12a3 3 0 0 1 4 4L8 20H4zM14 6l4 4M13 21h8" />
            </svg>
          </button>{" "}
          را وارد کنید. کد دمو <bdi>{persianDigits(demoCode)}</bdi> است.
        </AuthFormHeader>
        <div className={styles.field}>
          <AuthInput
            name="code"
            label="کد تأیید"
            autoComplete="one-time-code"
            inputMode="numeric"
            maxLength={5}
            autoFocus
            suffix={<OtpTimer deadline={deadline} onResend={onResend} />}
          />
        </div>
        <AuthTerms />
        <LoginFormActions onBack={onBack} />
      </Form>
    </Formik>
  );
}
