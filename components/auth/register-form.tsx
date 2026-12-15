import { Form, Formik } from "formik";
import type { z } from "zod";
import { registerSchema } from "@/config/zod/auth/register";
import { validateForm } from "@/config/zod/auth/validate-form";
import type { AuthStepProps } from "./auth-flow";
import { AuthFormHeader } from "./auth-form-header";
import { AuthInput } from "./auth-input";
import { AuthTerms } from "./auth-terms";
import { BirthDateField } from "./birth-date-field";
import { LoginFormActions } from "./login-form-actions";
import styles from "./auth-form.module.css";

interface RegistrationProps extends AuthStepProps {
  onBack: () => void;
  onContinue: (values: z.output<typeof registerSchema>) => void;
}

/** Pass the validated identity fields to the demo signup flow. */
export function RegisterForm({ onBack, onContinue, ...header }: RegistrationProps) {
  return (
    <Formik
      initialValues={{ firstName: "", lastName: "", nationalId: "", birthDate: "" }}
      validateOnMount
      validate={validateForm(registerSchema)}
      onSubmit={(values) => onContinue(registerSchema.parse(values))}
    >
      <Form dir="rtl" className={styles.form} data-step="register">
        <AuthFormHeader {...header} title="ثبت‌نام">
          برای ثبت‌نام دمو، اطلاعات آزمایشی وارد کنید.
        </AuthFormHeader>
        <div className={styles.field}>
          <AuthInput
            name="firstName"
            label="نام"
            autoFocus
            autoComplete="given-name"
            maxLength={100}
          />
          <AuthInput
            name="lastName"
            label="نام خانوادگی"
            autoComplete="family-name"
            maxLength={100}
          />
          <AuthInput
            name="nationalId"
            label="کد ملی"
            inputMode="numeric"
            autoComplete="off"
            maxLength={10}
          />
          <BirthDateField />
        </div>
        <AuthTerms />
        <LoginFormActions onBack={onBack} register />
      </Form>
    </Formik>
  );
}
