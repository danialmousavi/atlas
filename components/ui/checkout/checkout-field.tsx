import { useId, type ComponentPropsWithoutRef } from "react";
import styles from "./checkout.module.css";

type FieldProps = { label: string; hideLabel?: boolean } & (
  | ({ options?: never } & ComponentPropsWithoutRef<"input">)
  | ({
      options: readonly { value: string; label: string }[];
      placeholder?: string;
    } & ComponentPropsWithoutRef<"select">)
);

/** Render consistently labelled checkout inputs and native selects. */
export function CheckoutField(props: FieldProps) {
  const generatedId = useId();
  if (props.options) {
    const {
      options,
      label,
      hideLabel,
      placeholder = "انتخاب کنید",
      id = generatedId,
      ...select
    } = props;
    return (
      <label htmlFor={id} className={styles.field}>
        <span className={hideLabel ? "sr-only" : undefined}>{label}</span>
        <select {...select} id={id} className={styles.control}>
          <option value="" disabled>
            {placeholder}
          </option>
          {options.map(({ value, label: option }) => (
            <option key={value} value={value}>
              {option}
            </option>
          ))}
        </select>
      </label>
    );
  }
  const { label, hideLabel, id = generatedId, ...input } = props;
  return (
    <label htmlFor={id} className={styles.field}>
      <span className={hideLabel ? "sr-only" : undefined}>{label}</span>
      <input {...input} id={id} className={styles.control} />
    </label>
  );
}
