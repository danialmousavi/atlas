import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { useFormikContext } from "formik";
import styles from "./auth-form.module.css";

interface LoginFormActionsProps {
  onBack: () => void;
  register?: boolean;
}

/** Point each action toward its navigation direction in the RTL layout. */
function Arrow({ direction }: { direction: "left" | "right" }) {
  return (
    <svg
      aria-hidden="true"
      className={direction === "left" ? "rotate-180" : undefined}
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 12h17m-6-6 6 6-6 6" />
    </svg>
  );
}

/** Keep submission disabled while Formik checks or submits the current step. */
export function LoginFormActions({ onBack, register }: LoginFormActionsProps) {
  const { isValid, isValidating, isSubmitting, dirty, values } = useFormikContext<{
    phone?: string;
  }>();
  const continueDisabled = (!dirty && !values.phone) || !isValid || isValidating || isSubmitting;
  return (
    <div
      className={cn(
        styles.actions,
        "flex flex-wrap justify-between gap-2 border-t border-neutral-200",
      )}
    >
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={onBack}
        startIcon={<Arrow direction="right" />}
        className={cn(
          styles.action,
          "border-neutral-200 bg-neutral-50 text-neutral-900 hover:bg-neutral-100",
        )}
      >
        بازگشت
      </Button>
      <Button
        type="submit"
        variant="primary"
        size="sm"
        disabled={continueDisabled}
        endIcon={!register && <Arrow direction="left" />}
        className={cn(
          styles.action,
          "disabled:bg-neutral-100 disabled:bg-none disabled:text-neutral-600 disabled:shadow-none",
        )}
      >
        {register ? "ثبت‌نام" : "ادامه"}
      </Button>
    </div>
  );
}
