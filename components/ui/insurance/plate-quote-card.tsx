"use client";

import { useId, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { LicensePlateInput } from "./license-plate-input";
import { FreeZonePlateInput } from "./free-zone-plate-input";
import { cn } from "@/lib/cn";
import {
  normalizeDigits,
  persianDigits,
  plateLetters,
  validatePlate,
  validateVehicleDetails,
  vehicleOptions,
  type PlateDraft,
  type QuoteErrors,
  type QuoteField,
  type VehicleDetails,
  type VehicleOption,
  type VehicleQuoteRequest,
  type VehicleType,
} from "@/lib/vehicle-quote";
import styles from "./third-party-quote.module.css";

export interface PlateQuoteCardProps {
  frameSrc: string;
  vehicles?: readonly VehicleOption[];
  defaultVehicle?: VehicleType;
  letters?: readonly string[];
  submitLabel?: string;
  className?: string;
  collectFullName?: boolean;
  fullNameLabel?: string;
  fullNamePlaceholder?: string;
  nameIconSrc?: string;
  onSubmit?: (request: VehicleQuoteRequest, contact?: { fullName: string }) => void | Promise<void>;
}

interface VehicleQuotePanelProps {
  id: string;
  vehicle: VehicleOption;
  frameSrc: string;
  letters: readonly string[];
  submitLabel: string;
  collectFullName: boolean;
  fullNameLabel: string;
  fullNamePlaceholder: string;
  nameIconSrc?: string;
  onSubmit?: PlateQuoteCardProps["onSubmit"];
}

function VehicleQuotePanel({
  id,
  vehicle,
  frameSrc,
  letters,
  submitLabel,
  collectFullName,
  fullNameLabel,
  fullNamePlaceholder,
  nameIconSrc,
  onSubmit,
}: VehicleQuotePanelProps) {
  const [mode, setMode] = useState<"plate" | "without-plate">("plate");
  const [plate, setPlate] = useState<PlateDraft>({
    first: "",
    letter: letters[0] ?? "",
    middle: "",
    region: "",
    motorcycleNumber: "",
  });
  const [freeZoneNumber, setFreeZoneNumber] = useState("-70");
  const [useFreeZonePlate, setUseFreeZonePlate] = useState(false);
  const [details, setDetails] = useState<VehicleDetails>({ brand: "", model: "", year: "" });
  const [errors, setErrors] = useState<QuoteErrors>({});
  const [notice, setNotice] = useState("");
  const [fullName, setFullName] = useState("");
  const [fullNameError, setFullNameError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const errorId = `${id}-error`;
  const firstError = Object.values(errors)[0];

  function clearFeedback() {
    setErrors({});
    setFullNameError("");
    setNotice("");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    const form = event.currentTarget;
    const nextErrors =
      mode === "plate"
        ? useFreeZonePlate
          ? /^\d{5}-\d{2}$/.test(freeZoneNumber)
            ? {}
            : { freeZoneNumber: "شماره پلاک منطقه آزاد را کامل وارد کنید." }
          : validatePlate(vehicle.value, plate)
        : validateVehicleDetails(details);
    const nextFullNameError =
      collectFullName && fullName.trim().length < 2 ? "نام را وارد کنید." : "";
    setErrors(nextErrors);
    setFullNameError(nextFullNameError);
    setNotice("");
    const invalidField = Object.keys(nextErrors)[0] as QuoteField | undefined;
    if (invalidField) {
      (form.elements.namedItem(invalidField) as HTMLElement | null)?.focus();
      return;
    }
    if (nextFullNameError) {
      (form.elements.namedItem("fullName") as HTMLElement | null)?.focus();
      return;
    }

    let request: VehicleQuoteRequest;
    if (mode === "without-plate") {
      request = {
        mode,
        vehicleType: vehicle.value,
        details: { brand: details.brand.trim(), model: details.model.trim(), year: details.year },
      };
    } else if (useFreeZonePlate) {
      request = {
        mode: "free-zone",
        vehicleType: vehicle.value as "car" | "pickup",
        plate: { number: freeZoneNumber },
      };
    } else if (vehicle.value === "motorcycle") {
      request = { mode, vehicleType: "motorcycle", plate: { number: plate.motorcycleNumber } };
    } else {
      request = {
        mode,
        vehicleType: vehicle.value,
        plate: {
          first: plate.first,
          letter: plate.letter,
          middle: plate.middle,
          region: plate.region,
        },
      };
    }

    setSubmitting(true);
    try {
      await onSubmit?.(request, collectFullName ? { fullName: fullName.trim() } : undefined);
      setNotice(onSubmit ? "اطلاعات واردشده آمادهٔ استعلام است." : "قالب اطلاعات واردشده درست است.");
    } catch {
      setNotice("ارسال اطلاعات انجام نشد. دوباره تلاش کن.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className={styles.form} noValidate onSubmit={submit} aria-busy={submitting}>
      {mode === "plate" ? (
        <>
          {useFreeZonePlate ? (
            <FreeZonePlateInput
              name="freeZoneNumber"
              appearance="white"
              value={freeZoneNumber}
              invalid={Boolean(errors.freeZoneNumber)}
              onChange={(next) => {
                setFreeZoneNumber(next);
                clearFeedback();
              }}
            />
          ) : (
            <LicensePlateInput
              id={id}
              vehicleType={vehicle.value}
              frameSrc={frameSrc}
              value={plate}
              letters={letters}
              disabled={submitting}
              errors={errors}
              errorId={firstError ? errorId : undefined}
              onChange={(next) => {
                setPlate(next);
                clearFeedback();
              }}
            />
          )}
          {vehicle.value !== "motorcycle" && (
            <button
              type="button"
              className={styles.freeZoneToggle}
              onClick={() => {
                setUseFreeZonePlate((current) => !current);
                clearFeedback();
              }}
            >
              {useFreeZonePlate ? "تغییر به پلاک عادی (ملی)" : "تغییر به پلاک منطقه آزاد"}
            </button>
          )}
        </>
      ) : (
        <fieldset disabled={submitting} className={styles.vehicleDetails}>
          <legend className={styles.fieldLabel}>مشخصات {vehicle.label}</legend>
          {(
            [
              { name: "brand", label: "برند وسیله نقلیه" },
              { name: "model", label: "مدل" },
              { name: "year", label: "سال ساخت" },
            ] as const
          ).map((field) => (
            <label key={field.name} className={styles.detailsLabel} htmlFor={`${id}-${field.name}`}>
              {field.label}
              <input
                id={`${id}-${field.name}`}
                name={field.name}
                type="text"
                inputMode={field.name === "year" ? "numeric" : "text"}
                maxLength={field.name === "year" ? 4 : 60}
                className={styles.detailsInput}
                value={field.name === "year" ? persianDigits(details.year) : details[field.name]}
                aria-invalid={Boolean(errors[field.name])}
                aria-describedby={errors[field.name] ? errorId : undefined}
                onChange={(event) => {
                  setDetails({
                    ...details,
                    [field.name]:
                      field.name === "year"
                        ? normalizeDigits(event.target.value)
                        : event.target.value,
                  });
                  clearFeedback();
                }}
              />
            </label>
          ))}
        </fieldset>
      )}
      {collectFullName && (
        <label className={styles.nameField} htmlFor={`${id}-full-name`}>
          <span>{fullNameLabel}</span>
          <span className={styles.nameControl}>
            <input
              id={`${id}-full-name`}
              name="fullName"
              type="text"
              autoComplete="name"
              maxLength={80}
              disabled={submitting}
              value={fullName}
              placeholder={fullNamePlaceholder}
              aria-invalid={Boolean(fullNameError)}
              aria-describedby={fullNameError ? `${id}-full-name-error` : undefined}
              onChange={(event) => {
                setFullName(event.target.value);
                setFullNameError("");
                setNotice("");
              }}
            />
            {nameIconSrc ? (
              <Image src={nameIconSrc} alt="" width={18} height={18} />
            ) : (
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                aria-hidden="true"
              >
                <circle cx="12" cy="8" r="4" />
                <path d="M4 21a8 8 0 0 1 16 0" />
              </svg>
            )}
          </span>
          {fullNameError && (
            <span id={`${id}-full-name-error`} role="alert" className={styles.error}>
              {fullNameError}
            </span>
          )}
        </label>
      )}
      {firstError && (
        <p id={errorId} role="alert" className={styles.error}>
          {firstError}
        </p>
      )}
      <div className={styles.formActions}>
        <Button
          type="submit"
          size="sm"
          disabled={submitting}
          endIcon={<span aria-hidden="true">⟵</span>}
        >
          {submitting ? "در حال بررسی…" : submitLabel}
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={submitting}
          onClick={() => {
            setMode(mode === "plate" ? "without-plate" : "plate");
            clearFeedback();
          }}
        >
          {mode === "plate" ? "شماره پلاک ندارم" : "شماره پلاک دارم"}
        </Button>
      </div>
      {notice && (
        <p role="status" className={styles.notice}>
          {notice}
        </p>
      )}
    </form>
  );
}

export function PlateQuoteCard({
  frameSrc,
  vehicles = vehicleOptions,
  defaultVehicle = "car",
  letters = plateLetters,
  submitLabel = "استعلام قیمت",
  className,
  collectFullName = false,
  fullNameLabel = "نام",
  fullNamePlaceholder = "نام و نام خانوادگی را بنویسید...",
  nameIconSrc,
  onSubmit,
}: PlateQuoteCardProps) {
  const options = vehicles.length ? vehicles : vehicleOptions;
  const [active, setActive] = useState<VehicleType>(
    options.some((option) => option.value === defaultVehicle)
      ? defaultVehicle
      : (options[0]?.value ?? defaultVehicle),
  );
  const tabs = useRef<Partial<Record<VehicleType, HTMLButtonElement | null>>>({});
  const id = `plate-quote-${useId().replace(/:/g, "")}`;

  function navigateTabs(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next: number;
    if (event.key === "ArrowLeft") next = (index + 1) % options.length;
    else if (event.key === "ArrowRight") next = (index - 1 + options.length) % options.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = options.length - 1;
    else return;
    const option = options[next];
    if (!option) return;
    event.preventDefault();
    setActive(option.value);
    tabs.current[option.value]?.focus();
  }

  return (
    <div className={cn(styles.quoteCard, className)} aria-label="فرم استعلام بیمه شخص ثالث">
      <div
        className={styles.tabs}
        role="tablist"
        aria-label="نوع وسیله نقلیه"
        aria-orientation="horizontal"
      >
        {options.map((vehicle, index) => (
          <button
            key={vehicle.value}
            ref={(element) => {
              tabs.current[vehicle.value] = element;
            }}
            id={`${id}-tab-${vehicle.value}`}
            type="button"
            role="tab"
            aria-selected={active === vehicle.value}
            aria-controls={`${id}-panel-${vehicle.value}`}
            tabIndex={active === vehicle.value ? 0 : -1}
            onClick={() => setActive(vehicle.value)}
            onKeyDown={(event) => navigateTabs(event, index)}
          >
            {vehicle.label}
          </button>
        ))}
      </div>
      {options.map((vehicle) => (
        <div
          key={vehicle.value}
          role="tabpanel"
          id={`${id}-panel-${vehicle.value}`}
          aria-labelledby={`${id}-tab-${vehicle.value}`}
          hidden={active !== vehicle.value}
        >
          <VehicleQuotePanel
            id={`${id}-${vehicle.value}`}
            vehicle={vehicle}
            frameSrc={frameSrc}
            letters={letters}
            submitLabel={submitLabel}
            collectFullName={collectFullName}
            fullNameLabel={fullNameLabel}
            fullNamePlaceholder={fullNamePlaceholder}
            nameIconSrc={nameIconSrc}
            onSubmit={onSubmit}
          />
        </div>
      ))}
    </div>
  );
}
