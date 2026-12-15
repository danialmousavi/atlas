import { useId, type ComponentProps, type ReactNode } from "react";
import { useField } from "formik";
import { cn } from "@/lib/cn";
import styles from "./auth-form.module.css";

interface AuthInputProps extends ComponentProps<"input"> {
  name: string;
  label: string;
  suffix?: ReactNode;
}

/** Bind a labelled input and its optional inline control to Formik. */
export function AuthInput({ name, label, suffix, ...props }: AuthInputProps) {
  const id = useId();
  const [field, meta] = useField<string>(name);
  const error =
    meta.touched || (props.maxLength && field.value.length >= props.maxLength)
      ? meta.error
      : undefined;

  return (
    <div className="min-w-0">
      <label htmlFor={id} className={cn(styles.label, "mb-2 block font-medium text-neutral-900")}>
        {label}
      </label>
      <div className="flex items-stretch gap-2">
        <input
          {...props}
          {...field}
          id={id}
          placeholder={label}
          dir={props.inputMode && field.value ? "ltr" : "rtl"}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? id + "-error" : undefined}
          className={cn(
            styles.input,
            "w-full min-w-0 rounded-2xl border border-neutral-200 bg-neutral-50 text-start text-neutral-900 placeholder:text-neutral-400 focus-visible:outline-2 focus-visible:outline-accent aria-invalid:border-orange",
          )}
        />
        {suffix}
      </div>
      {error && (
        <p id={id + "-error"} role="alert" className={cn(styles.message, "mt-2 text-orange")}>
          {error}
        </p>
      )}
    </div>
  );
}
