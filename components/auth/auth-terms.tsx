import Link from "next/link";
import { informationRoutes } from "@/config/site-information";
import styles from "./auth-form.module.css";

/** Show the consent copy shared by verification and registration. */
export function AuthTerms() {
  return (
    <p className={styles.terms}>
      استفاده از دات‌وان به معنی پذیرش{" "}
      <Link
        href={informationRoutes.terms}
        target="_blank"
        rel="noopener"
        className="text-neutral-900 underline"
      >
        شرایط و قوانین
      </Link>{" "}
      این سرویس و{" "}
      <Link
        href={`${informationRoutes.terms}#privacy`}
        target="_blank"
        rel="noopener"
        className="text-neutral-900 underline"
      >
        حفظ حریم خصوصی
      </Link>{" "}
      کاربران است.
    </p>
  );
}
