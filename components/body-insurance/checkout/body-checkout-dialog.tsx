import { useId } from "react";
import { AssetImage } from "@/components/ui/asset-image";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { bodyAssets } from "@/config/body-insurance";
import styles from "./body-checkout.module.css";

const policiesHref = "/user-dashboard/policies";

/** Show the inspection notice before delivery and the simulated payment result after review. */
export function BodyCheckoutDialog({
  mode,
  onClose,
  onContinue,
}: {
  mode: "inspection" | "success" | "failure" | null;
  onClose: () => void;
  onContinue: () => void;
}) {
  const title = useId();
  const description = useId();
  const inspection = mode === "inspection";
  const success = mode === "success";

  return (
    <Modal
      open={mode !== null}
      onClose={onClose}
      labelledBy={title}
      describedBy={description}
      className={styles.dialog}
    >
      {inspection ? (
        <div className={styles.inspection}>
          <AssetImage src={bodyAssets.guide} alt="" width={180} height={100} />
          <h2 id={title} className="sr-only">
            بازدید آنلاین خودرو
          </h2>
          <p id={description}>
            پس از تکمیل پرداخت، برای انجام بازدید آنلاین و پیگیری وضعیت بیمه‌نامه، از پروفایل کاربری
            وارد بخش «بیمه‌های من» شوید.
          </p>
          <div className={styles.dialogActions} data-full="true">
            <Button size="sm" onClick={onContinue}>
              متوجه شدم
            </Button>
          </div>
        </div>
      ) : (
        <div className={styles.result}>
          <span aria-hidden="true" className={styles.resultMark} data-success={success}>
            {success ? "✓" : "×"}
          </span>
          <h2 id={title}>{success ? "پرداخت موفق" : "پرداخت ناموفق"}</h2>
          <p id={description}>
            {success ? (
              <>
                بیمه‌نامه شما در مرحله <strong>درحال صدور</strong> قرار گرفت.
                <br />
                از بخش بیمه‌های من نتیجه را پیگیری کنید.
              </>
            ) : (
              <>
                بیمه‌نامه شما در مرحله <strong>در انتظار پرداخت</strong> قرار گرفت.
                <br />
                لطفاً از بخش بیمه‌های من نسبت به پرداخت اقدام نمایید تا بیمه‌نامه شما صادر شود.
              </>
            )}
          </p>
          <div className={styles.dialogActions} data-full={!success}>
            {success && (
              <Button href="/" size="sm" variant="outline">
                صفحه اصلی
              </Button>
            )}
            <Button href={policiesHref} size="sm">
              بیمه‌های من
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
