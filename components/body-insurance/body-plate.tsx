"use client";

import { useId } from "react";
import { LicensePlateInput } from "@/components/ui/insurance/license-plate-input";
import { FreeZonePlateInput } from "@/components/ui/insurance/free-zone-plate-input";
import { plateLetters, type PlateDraft } from "@/lib/vehicle-quote";
import styles from "./body-quote.module.css";

interface BodyPlateProps {
  plate: PlateDraft;
  zoneNumber: string;
  freeZone: boolean;
  readOnly?: boolean;
  onPlateChange: (plate: PlateDraft) => void;
  onZoneChange: (number: string) => void;
}

/** Reuse the national and free-zone plate controls for both input and preview. */
export function BodyPlate({
  plate,
  zoneNumber,
  freeZone,
  readOnly,
  onPlateChange,
  onZoneChange,
}: BodyPlateProps) {
  const id = useId();
  return (
    <div
      className={styles.plateWrap}
      data-preview={readOnly}
      aria-label={readOnly ? "شماره پلاک ثبت‌شده" : undefined}
    >
      {freeZone ? (
        <fieldset>
          {!readOnly && <legend>شماره پلاک</legend>}
          <FreeZonePlateInput value={zoneNumber} onChange={onZoneChange} disabled={readOnly} />
        </fieldset>
      ) : (
        <LicensePlateInput
          id={id}
          vehicleType="car"
          frameSrc="/icons/frame.svg"
          value={plate}
          letters={plateLetters}
          onChange={onPlateChange}
          disabled={readOnly}
          plateClassName={styles.nationalPlate}
          hideLabel={readOnly}
        />
      )}
    </div>
  );
}
