import { useFormikContext } from "formik";
import { useEffect, useId, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { isOwnerDocument, ownerDocumentAccept } from "@/config/zod/body-insurance/owner";
import type { OwnerValues } from "./body-checkout";
import styles from "./body-checkout.module.css";

/** Keep each selected image in the form and report the selected file name. */
function DocumentPicker({
  name,
  label,
}: {
  name: "front" | "back" | "registration";
  label: string;
}) {
  const { values, setFieldValue } = useFormikContext<OwnerValues>();
  const input = useRef<HTMLInputElement>(null);
  const heading = useId();
  const [invalid, setInvalid] = useState(false);
  const file = values[name];
  const preview = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = preview.current;
    if (!file || !element) return;
    const url = URL.createObjectURL(file);
    element.style.backgroundImage = `url("${url}")`;
    return () => URL.revokeObjectURL(url);
  }, [file]);

  return (
    <div className={styles.document} role="group" aria-labelledby={heading} data-selected={!!file}>
      {/* A browser object URL previews the local file without uploading it. */}
      {file && <div ref={preview} className={styles.documentPreview} aria-hidden="true" />}
      <p id={heading}>{label}</p>
      <input
        hidden
        ref={input}
        type="file"
        accept={ownerDocumentAccept}
        onChange={(event) => {
          const selected = event.currentTarget.files?.[0];
          if (!selected) return;
          const valid = isOwnerDocument(selected);
          setInvalid(!valid);
          void setFieldValue(name, valid ? selected : null);
          event.currentTarget.value = "";
        }}
      />
      {invalid && (
        <p role="alert" className={styles.error}>
          تصویر JPG، PNG یا WebP انتخاب کنید.
        </p>
      )}
      {file && (
        <p className={styles.filename} role="status">
          <bdi>{file.name}</bdi>
        </p>
      )}
      <Button
        variant="outline"
        size="sm"
        className={styles.uploadButton}
        aria-label={`${file ? "بارگذاری مجدد" : "بارگذاری"} ${label}`}
        onClick={() => input.current?.click()}
      >
        {file ? "بارگذاری مجدد" : "بارگذاری"}
      </Button>
    </div>
  );
}

/** Render separate pickers for the front and back of the vehicle document. */
export function OwnerDocuments() {
  return (
    <div className={`${styles.twoColumns} ${styles.documents}`}>
      <DocumentPicker name="front" label="عکس روی کارت یا برگه سبز ماشین" />
      <DocumentPicker name="back" label="عکس پشت کارت یا برگه سبز ماشین" />
      <DocumentPicker name="registration" label="عکس تکمیلی مدرک خودرو (اختیاری)" />
    </div>
  );
}
