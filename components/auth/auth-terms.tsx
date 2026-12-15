import styles from "./auth-form.module.css";

/** Show the consent copy shared by verification and registration. */
export function AuthTerms() {
  return (
    <p className={styles.terms}>
      استفاده از دات‌وان به معنی پذیرش <span className="text-neutral-900">شرایط و قوانین</span> این
      سرویس و <span className="text-neutral-900">حفظ حریم خصوصی</span> کاربران است.
    </p>
  );
}
